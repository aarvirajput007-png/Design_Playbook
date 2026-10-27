import type { ReactNode } from 'react';
import { Copy } from 'lucide-react';
import { copyText } from '../lib/copy';
import { useToast } from '../lib/toast';

/** Dark code panel. `fill` stretches it to its parent's height and scrolls the code inside. */
export function CodeBlock({ code, label, fill = false, actions }: { code: string; label: string; fill?: boolean; actions?: ReactNode }) {
  const toast = useToast();
  return (
    <div className={`flex flex-col overflow-hidden rounded-lg border border-[#2b2b28] bg-[#1c1c1a] ${fill ? 'h-full' : ''}`}>
      <div className="flex h-9 shrink-0 items-center gap-1 border-b border-[#2b2b28] px-3">
        <span className="text-[11.5px] font-medium text-[#a8a8a2]">{label}</span>
        <button
          className="ml-auto flex items-center gap-1.5 rounded px-2 py-1 text-[11.5px] text-[#d4d4cf] hover:bg-[#2b2b28]"
          onClick={async () => {
            await copyText(code);
            toast(`${label} copied`);
          }}
        >
          <Copy size={12} /> Copy
        </button>
        {actions}
      </div>
      <pre className={`overflow-auto p-3 font-mono text-[11.5px] leading-[1.6] text-[#e8e8e3] ${fill ? 'min-h-0 flex-1' : 'max-h-72'}`}>
        <code>{code}</code>
      </pre>
    </div>
  );
}
