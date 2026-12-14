import { askModel, releaseModel } from '@/services/initModel';
import { grammarPromptTemplate } from '@/constants/prompts';
import { Grammar } from '@/types/jlpt';
import { modelMappings } from '@/constants/models';

export type Response = {
  explanation: string;
  examples: { japanese: string; english: string }[];
}

function fillTemplate(template: string, data: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (_, key) => data[key] ?? `{${key}}`);
}

export async function ExplainGrammar(pattern: string, pattern_rows: Grammar[]): Promise<Response> {
  let grammar;
  const other_meanings = [];
  for (const row of pattern_rows) {
    if (row.pattern === pattern) {
      grammar = row;
      continue;
    }
    other_meanings.push(row.meaning);
  }

  if (!grammar) {
    return { explanation: '', examples: [] };
  }

  const grammarPrompt = fillTemplate(grammarPromptTemplate, {
    pattern: grammar.pattern,
    romaji: grammar.romaji || '',
    meaning: grammar.meaning,
    formation: grammar.formation,
    other_meanings: other_meanings.join(', '),
    examples: grammar.examples.join(', ')
  });

  let response = JSON.parse(await askModel({ systemPrompt: grammarPrompt }));

  let validExamples = response?.examples.every((example: {japanese: string, english: string}) => example.japanese !== undefined && example.english !== undefined);
  while (response?.examples === undefined || !validExamples) {
    response = JSON.parse(await askModel({ systemPrompt: grammarPrompt }));
    validExamples = response?.examples.every((example: {japanese: string, english: string}) => example.japanese !== undefined && example.english !== undefined);
  }

  // if (response.explanation.length < 80) {
  //   const expansionPrompt = fillTemplate(expansionPromptTemplate, {
  //     pattern: grammar.pattern
  //   });
    
  //   const expandedResponse = await askModel({ systemPrompt: grammarPrompt, messages: [{ role: 'user', content: expansionPrompt }] })

  //   response = JSON.parse(expandedResponse);
  // }

  let { explanation, examples } = response;

  // for (let i = 0; i < 3; i++) {
  //   const reviewerPrompt = fillTemplate(reviewerPromptTemplate, {
  //     pattern: grammar.pattern,
  //     level: grammar.level,
  //     meaning: grammar.meaning,
  //     explanation: explanation,
  //     examples: JSON.stringify(examples), 
  //   });
  //   const reviewerResponse = await askModel({ systemPrompt: reviewerPrompt })
  //   const { status, reasoning, needs_fixes } = JSON.parse(reviewerResponse);

  //   if (status === 'pass') {
  //     break;
  //   } else {
  //     const revisionPrompt = fillTemplate(revisionPromptTemplate, {
  //       pattern: grammar.pattern,
  //       romaji: grammar.romaji,
  //       level: grammar.level,
  //       meaning: grammar.meaning,
  //       reasoning: reasoning,
  //       needs_fixes: needs_fixes.join(', ')
  //     })
  //     const newResponse = await askModel({ systemPrompt: revisionPrompt })
  //     const parsedResponse = JSON.parse(newResponse);
  //     explanation = parsedResponse.explanation;
  //     examples = parsedResponse.examples;
  //   }
  // }

  const model = modelMappings.get('qwen');
  if (model) {
    releaseModel(model);
  }
  return { explanation, examples }
}
