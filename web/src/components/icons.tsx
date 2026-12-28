/** One set of line icons: 16 px, 1.5 stroke, in the colour of the text beside them. */
const icon = (paths: React.ReactNode) =>
  function Icon({ className = "" }: { className?: string }) {
    return (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`shrink-0 ${className}`}>
        {paths}
      </svg>
    );
  };

export const FileIcon = icon(<path d="M9 1.75H4.25a1 1 0 0 0-1 1v10.5a1 1 0 0 0 1 1h7.5a1 1 0 0 0 1-1V5.5L9 1.75Z M9 1.75V5.5h3.75" />);
export const MicIcon = icon(<><rect x="5.75" y="1.75" width="4.5" height="7.5" rx="2.25" /><path d="M3.25 7.5a4.75 4.75 0 0 0 9.5 0M8 12.25v2" /></>);
export const CloseIcon = icon(<path d="m4 4 8 8M12 4l-8 8" />);
export const DownloadIcon = icon(<path d="M8 2v8M4.75 7 8 10.25 11.25 7M2.75 13.25h10.5" />);
export const DownIcon = icon(<path d="M8 2.75v10.5M3.75 9 8 13.25 12.25 9" />);
export const SendIcon = icon(<path d="M8 13.25V2.75M3.75 7 8 2.75 12.25 7" />);
export const ClipIcon = icon(<path d="m13.25 7.5-5.4 5.4a3.2 3.2 0 0 1-4.5-4.5l5.6-5.6a2.1 2.1 0 0 1 3 3l-5.5 5.5a1 1 0 0 1-1.5-1.5l5-5" />);
export const CheckIcon = icon(<path d="m3.25 8.5 3 3 6.5-7" />);
export const ChevronIcon = icon(<path d="m5 6.5 3 3 3-3" />);
export const PlayIcon = icon(<path d="M5 3.25v9.5L12.5 8 5 3.25Z" />);
export const StopIcon = icon(<rect x="4" y="4" width="8" height="8" rx="1" />);
export const PlusIcon = icon(<path d="M8 3.25v9.5M3.25 8h9.5" />);
export const ArchiveIcon = icon(<path d="M2.25 3.25h11.5v3H2.25zM3.25 6.25v6.5h9.5v-6.5M6.5 9h3" />);
