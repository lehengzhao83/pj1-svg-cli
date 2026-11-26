export interface DirectoryEntry { readonly name: string; readonly kind: 'directory'|'file'|'link' }
export interface DirectoryReader { cwd(): string; list(path: string): readonly DirectoryEntry[] }

