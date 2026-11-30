import { File, Paths } from 'expo-file-system';
import { useState, useCallback } from 'react';

type Props = {
    modelUrl: string,
    modelFilename: string
};

type Output = {
    progress: number,
    fileUri: string
    downloadModel: () => void;
};

export default function getModel({ modelUrl, modelFilename }: Props): Output {
    const [progress, setProgress] = useState(0);
    const [fileUri, setFileUri] = useState('');
    const file = new File(Paths.document, modelFilename)

    // Check if model exists
    if (file.exists) {
        return { progress: 100, fileUri: file.uri, downloadModel: () => {} };
    }

    // Build hugging face URL
    const downloadUrl = `${modelUrl}${modelFilename}`;

    const downloadModel = useCallback(async () => {
        // Download the model
        try {
            const downloadFile = await File.downloadFileAsync(downloadUrl, file, {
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
    }, []);

    return { progress: progress, fileUri: fileUri, downloadModel: downloadModel };

}
