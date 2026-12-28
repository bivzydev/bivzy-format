import { ToolIconName } from '../tool-icon.component';

export type ToolId = 'jwt' | 'guid' | 'base64' | 'password' | 'qr' | 'timestamp' | 'regex';
export type ToolCategory = 'Security' | 'Encoding' | 'Utilities' | 'Testing';
export type Base64Action = 'encode' | 'decode';
export type TimestampUnit = 'seconds' | 'milliseconds';
export type TimestampDirection = 'to-date' | 'to-timestamp';

export interface DeveloperTool {
  id: ToolId;
  label: string;
  icon: ToolIconName;
  description: string;
  category: ToolCategory;
}

export interface FeaturedTool {
  label: string;
  icon: ToolIconName;
  description: string;
  category: string;
  href: string;
}
