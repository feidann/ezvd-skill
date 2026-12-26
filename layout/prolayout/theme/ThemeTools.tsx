import { useRef, useState } from 'react';
import { DownloadCircleOutlined, SkinOutlined, UploadOutlined } from '@easyv/react-icons';
import { Button, Dropdown, DropdownItem, message } from '@easyv/theme-variables-react';

const endpoint = '/__ezvd/theme';

export function ThemeTools() {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  async function upload(file: File) {
    if (busy) return;
    setBusy(true);
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/octet-stream', 'X-EZVD-Theme': file.name.split('.').pop()!.toLowerCase() },
        body: file,
      });
      if (!response.headers.get('content-type')?.startsWith('text/plain')) throw Error('请检查本地主题服务是否已启用');
      const result = await response.text();
      if (!response.ok) throw Error(result);
      message.success(result);
    } catch (error) {
      message.error(error instanceof Error ? error.message : '未能写入项目主题');
    } finally { setBusy(false); }
  }
  return <>
    <Dropdown align="end" contentAppearance="compact"
      trigger={<Button aria-label="项目主题" variant="secondary" size="icon-sm" disabled={busy}><SkinOutlined /></Button>}>
      <DropdownItem onSelect={() => {
        const link = document.createElement('a');
        link.href = endpoint;
        link.download = 'theme-template.css';
        link.click();
      }}><DownloadCircleOutlined />下载主题模板</DropdownItem>
      <DropdownItem onSelect={() => input.current?.click()}><UploadOutlined />上传并替换主题</DropdownItem>
    </Dropdown>
    <input hidden ref={input} type="file" accept=".css,.json,.zip" aria-label="上传项目主题" onChange={event => {
      const file = event.target.files?.[0];
      event.target.value = '';
      if (file) void upload(file);
    }} />
  </>;
}
