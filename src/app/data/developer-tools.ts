import {
  DeveloperTool,
  FeaturedTool,
  ToolCategory
} from '../models/developer-tool';

export const FEATURED_DEVELOPER_TOOLS: FeaturedTool[] = [
  {
    label: 'JSON Formatter',
    icon: 'json',
    description: 'Format, validate, and beautify JSON instantly in your browser.',
    category: 'JSON',
    href: '/json-formatter'
  },
  {
    label: 'SQL Formatter',
    icon: 'sql',
    description: 'Beautify and format SQL queries for improved readability.',
    category: 'SQL',
    href: '/sql-formatter'
  },
  {
    label: 'JSON to C#',
    icon: 'csharp',
    description: 'Generate C# classes from JSON data automatically.',
    category: 'Converter',
    href: '/json-to-csharp'
  }
];

export const DEVELOPER_TOOLS: DeveloperTool[] = [
  { id: 'jwt', label: 'JWT Decoder', icon: 'jwt', description: 'Decode JWT headers and payloads locally without sending data to servers.', category: 'Security' },
  { id: 'guid', label: 'GUID Generator', icon: 'guid', description: 'Generate secure, random GUIDs for .NET, SQL Server and distributed systems.', category: 'Utilities' },
  { id: 'base64', label: 'Base64 Encoder / Decoder', icon: 'base64', description: 'Encode plain text or decode Base64 directly in your browser.', category: 'Encoding' },
  { id: 'password', label: 'Password Generator', icon: 'password', description: 'Generate strong passwords with your choice of length and character sets.', category: 'Security' },
  { id: 'qr', label: 'QR Code Generator', icon: 'qr', description: 'Create a QR code from a URL, text or contact information.', category: 'Testing' },
  { id: 'timestamp', label: 'Unix Timestamp Converter', icon: 'timestamp', description: 'Convert Unix timestamps to readable dates and back again.', category: 'Utilities' },
  { id: 'regex', label: 'Regex Tester', icon: 'regex', description: 'Test regular expressions and inspect matching results.', category: 'Testing' }
];

export const DEVELOPER_TOOL_CATEGORIES: {
  id: ToolCategory;
  label: string;
}[] = [
  { id: 'Security', label: 'Security' },
  { id: 'Encoding', label: 'Encoding' },
  { id: 'Utilities', label: 'Utilities' },
  { id: 'Testing', label: 'Testing' }
];
