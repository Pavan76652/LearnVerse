import type { ContentBlockRecord, DownloadResourcesPayload } from '@learnverse/content-engine';
import { Textarea } from '@learnverse/ui';

export interface DownloadResourcesEditorProps {
  block: ContentBlockRecord<'download_resources'>;
  onChange: (payload: DownloadResourcesPayload) => void;
}

export function DownloadResourcesEditor({ block, onChange }: DownloadResourcesEditorProps) {
  const payload = block.payload as DownloadResourcesPayload;

  return (
    <div className="space-y-3" data-editor-type="download_resources">
      <Textarea
        label="Payload (JSON)"
        rows={12}
        value={JSON.stringify(payload, null, 2)}
        onChange={(e) => {
          try {
            onChange(JSON.parse(e.target.value) as DownloadResourcesPayload);
          } catch {
            // allow typing until valid JSON
          }
        }}
      />
    </div>
  );
}
