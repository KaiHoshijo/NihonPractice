import { File, Paths } from 'expo-file-system';
import { useMemo, useCallback, useState } from 'react';

type Props = {
    modelUrl: string,
    modelFilename: string
};

type Output = {
    progress: number,
    fileUri: string
    downloadModel: () => void;
    resetState: () => void;
};

export function GetModel({ modelUrl, modelFilename }: Props): Output {
    const file = useMemo(() => new File(Paths.document, modelFilename), [modelFilename]);
    const [fileUri, setFileUri] = useState(file.exists ? file.uri : '');
    const [progress, setProgress] = useState(fileUri ? 100 : 0);

    // Build hugging face URL
    const downloadUrl = `${modelUrl}${modelFilename}`;

    const downloadModel = useCallback(async () => {
        // Download the model
        try {
            console.log(downloadUrl);
            await File.downloadFileAsync(downloadUrl, file, {
                onProgress: ({ bytesWritten, totalBytes }) => {
                    const written = Number(bytesWritten);
                    const total = Number(totalBytes);
                    if (total > 0) setProgress(written / total * 100);
                }
            });

            setFileUri(file.uri);
            setProgress(100);
        } catch (error) {
            console.log("Download failed", error);
            setProgress(-1);
        }
    }, [file, downloadUrl]);

    const deleteModel = useCallback(() => {
        const file = new File(Paths.document, modelFilename);
        if (file.exists) {
            file.delete();
        }
    }, [modelFilename]);

    const resetState = () => {
        deleteModel();
        setProgress(0);
        setFileUri('');
    };

    return { progress, fileUri, downloadModel: downloadModel, resetState };
}
