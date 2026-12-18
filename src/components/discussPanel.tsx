import { SidePanel } from '@/components/sidePanel';
import AgentDiscuss from '@/components/AgentDiscuss';

interface DiscussPanelProps {
  visible: boolean;
  onClose: () => void;
  systemPrompt?: string;
}

export default function DiscussPanel({ visible, onClose, systemPrompt }: DiscussPanelProps) {
  return (
    <SidePanel
      visible={visible}
      onClose={onClose} 
    >
      <AgentDiscuss systemPrompt={systemPrompt || ''} />
    </SidePanel>
  )
}
