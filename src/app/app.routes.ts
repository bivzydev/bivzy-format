import { Component } from '@angular/core';
import { Routes } from '@angular/router';

@Component({
  selector: 'app-seo-route',
  standalone: true,
  template: '',
  styles: [':host { display: none; }']
})
export class SeoRouteMarker {}

export interface SeoFaq {
  question: string;
  answer: string;
}

export type SeoPageKey =
  | 'home'
  | 'json'
  | 'sql'
  | 'csharp'
  | 'validator'
  | 'tools'
  | 'content';

export interface SeoContentSection {
  heading: string;
  paragraphs: string[];
  items?: string[];
}

export interface SeoRelatedLink {
  title: string;
  href: string;
}

export interface SeoRouteData {
  title: string;
  description: string;
  keywords?: string;
  h1: string;
  mode: 'json' | 'sql' | 'csharp';
  page: SeoPageKey;
  breadcrumbLabel: string;
  introduction: string;
  sections?: SeoContentSection[];
  relatedToolHref?: string;
  relatedLinks?: SeoRelatedLink[];
  features?: string[];
  benefitsHeading?: string;
  benefits?: string[];
  stepsHeading?: string;
  steps?: string[];
  supportedItems?: string[];
  faqs?: SeoFaq[];
  whyText?: string;
}

export const SEO_PAGES = {
  home: {
    title: 'JSON Formatter, SQL Formatter & JSON to C# Converter | Bivzy Format',
    description: 'Format, beautify and minify JSON and SQL code online. Convert JSON to C# classes instantly. Free, secure and browser-based. 100% client-side processing.',
    h1: 'Format JSON, SQL & Generate C# Classes Instantly',
    mode: 'json',
    page: 'home',
    breadcrumbLabel: 'Home',
    introduction: 'Bivzy Format is a free online developer tool that helps format, beautify, and minify JSON and SQL code directly in the browser. Convert JSON into C# classes instantly, improve readability of SQL scripts, and work with structured data more efficiently. All processing happens locally in the browser, ensuring privacy and performance.',
    features: [
      'JSON Formatter',
      'JSON Beautifier',
      'JSON Minifier',
      'SQL Formatter',
      'SQL Beautifier',
      'JSON to C# Converter',
      'Browser-based processing',
      'Privacy-first design',
      'Fast and responsive experience'
    ],
    whyText: 'Bivzy Format is designed for developers who frequently work with APIs, databases, and structured data. Whether you need to format JSON responses, organize SQL queries, or generate C# classes from JSON, the platform provides quick and reliable tools without requiring software installation.'
  },
  json: {
    title: 'Free Online JSON Formatter | Bivzy Format',
    description: 'Format, beautify, validate, and minify JSON online for free. Make API responses easier to read with private, browser-based processing and no uploads.',
    h1: 'JSON Formatter and Beautifier Online',
    mode: 'json',
    page: 'json',
    breadcrumbLabel: 'JSON Formatter',
    introduction: 'A JSON formatter helps developers transform compact or unformatted JSON data into a readable structure. Proper formatting improves debugging, API development, data analysis, and overall code maintenance.',
    benefitsHeading: 'Benefits of JSON Formatting',
    benefits: [
      'Improves readability',
      'Makes debugging easier',
      'Helps validate JSON structure',
      'Better API response analysis',
      'Easier collaboration between developers'
    ],
    stepsHeading: 'How to Use the JSON Formatter',
    steps: [
      'Paste JSON data.',
      'Click Format.',
      'Review formatted output.',
      'Copy or download the result.'
    ],
    faqs: [
      { question: 'Is the JSON formatter free?', answer: 'Yes, it is completely free.' },
      { question: 'Is my data uploaded to a server?', answer: 'No, all processing occurs in your browser.' },
      { question: 'Can I format large JSON files?', answer: 'Yes, the formatter supports large JSON documents depending on browser limits.' }
    ]
  },
  sql: {
    title: 'Free Online SQL Formatter | Bivzy Format',
    description: 'Format and minify SQL queries online for free. Improve query readability with a fast SQL formatter that runs privately in your browser.',
    h1: 'SQL Formatter and Beautifier Online',
    mode: 'sql',
    page: 'sql',
    breadcrumbLabel: 'SQL Formatter',
    introduction: 'A SQL formatter automatically organizes and beautifies SQL queries to improve readability and maintainability. Properly formatted SQL helps developers understand complex scripts and database logic quickly.',
    benefitsHeading: 'Benefits of SQL Formatting',
    benefits: [
      'Better query readability',
      'Simplified debugging',
      'Consistent formatting standards',
      'Easier maintenance',
      'Improved team collaboration'
    ],
    supportedItems: [
      'SELECT',
      'INSERT',
      'UPDATE',
      'DELETE',
      'CREATE TABLE',
      'ALTER TABLE',
      'Stored Procedures'
    ],
    faqs: [
      { question: 'Does the formatter modify query logic?', answer: 'No, only formatting is changed.' },
      { question: 'Is the tool free?', answer: 'Yes, completely free.' },
      { question: 'Are SQL scripts uploaded anywhere?', answer: 'No, all processing is done locally in the browser.' }
    ]
  },
  csharp: {
    title: 'JSON to C# Class Generator | Bivzy Format',
    description: 'Generate C# classes from JSON samples, including nested objects and collections. Create .NET models for free with private, browser-based conversion.',
    h1: 'Convert JSON to C# Classes',
    mode: 'csharp',
    page: 'csharp',
    breadcrumbLabel: 'JSON to C# Converter',
    introduction: 'The JSON to C# Converter helps .NET developers generate strongly typed C# classes directly from JSON samples. This saves development time and reduces manual coding errors.',
    benefitsHeading: 'Benefits of JSON to C# Conversion',
    benefits: [
      'Faster model generation',
      'Strongly typed classes',
      'Reduced manual effort',
      'Better API integration',
      'Improved maintainability'
    ],
    stepsHeading: 'How It Works',
    steps: [
      'Paste JSON sample.',
      'Generate classes.',
      'Copy the generated C# code.',
      'Use the classes in .NET applications.'
    ],
    faqs: [
      { question: 'Does it support nested JSON?', answer: 'Yes, nested JSON objects and arrays are supported.' },
      { question: 'Does it generate C# properties automatically?', answer: 'Yes, properties and nested classes are generated from the JSON sample.' },
      { question: 'Is it free to use?', answer: 'Yes, the JSON to C# converter is free to use.' }
    ]
  },
  validator: {
    title: 'Free JSON Validator Online | Bivzy Format',
    description: 'Validate JSON syntax online for free, then format the result for easier reading. Private browser-based processing with no uploads.',
    h1: 'Free JSON Validator Online',
    mode: 'json',
    page: 'validator',
    breadcrumbLabel: 'JSON Validator',
    introduction: 'Validate JSON syntax and inspect a readable, formatted result in your browser. Your data stays on your device and is never uploaded.',
    benefitsHeading: 'JSON Validation Made Simple',
    benefits: [
      'Check JSON syntax as you format',
      'See clear errors for invalid input',
      'Keep API data private in your browser',
      'Copy or download a formatted result'
    ],
    stepsHeading: 'How to Validate JSON',
    steps: [
      'Paste or enter JSON data.',
      'Select Format / Beautify.',
      'Review the formatted JSON or syntax error.'
    ]
  },
  tools: {
    title: 'Free Online Developer Tools | JWT, GUID & Base64 | Bivzy Format',
    description: 'Free online developer tools including JSON Formatter, SQL Formatter, JSON to C# Converter, JWT Decoder, GUID Generator and more. No installation required.',
    h1: 'Free Online Developer Tools',
    mode: 'json',
    page: 'tools',
    breadcrumbLabel: 'Developer Tools',
    introduction: 'A collection of practical developer utilities that run entirely in your browser. Your input is not uploaded to a server.',
    features: [
      'JSON formatter and beautifier',
      'SQL formatter',
      'JSON to C# class converter',
      'JWT decoder (decoding only; signatures are not verified)',
      'GUID generator using cryptographically secure randomness',
      'Base64 encoder and decoder',
      'Cryptographically secure password generator',
      'QR code generator',
      'Unix timestamp converter',
      'Regular expression tester'
    ]
  },
  whatIsJwt: {
    title: 'What Is a JWT? JSON Web Token Guide | Bivzy Format',
    description: 'Learn what JSON Web Tokens contain, how headers, payloads and signatures work, and what JWT decoding can and cannot tell you.',
    keywords: 'what is JWT, JSON Web Token, JWT structure, JWT claims, JWT signature',
    h1: 'What Is a JWT (JSON Web Token)?',
    mode: 'json',
    page: 'content',
    breadcrumbLabel: 'What Is a JWT?',
    introduction: 'A JSON Web Token (JWT) is a compact, URL-safe format for carrying claims between parties. It is commonly used in authentication systems and APIs. A JWT is a token format, not an encryption method by itself.',
    sections: [
      {
        heading: 'The three parts of a JWT',
        paragraphs: ['A typical signed JWT has three Base64URL-encoded sections separated by periods: header.payload.signature. The header describes the token type and signing algorithm, while the payload contains claims such as an issuer, subject, audience or expiration time. The signature lets a verifier check that the signed content has not been changed.']
      },
      {
        heading: 'Are JWT payloads secret?',
        paragraphs: ['Usually, no. Base64URL encoding is not encryption. Anyone who obtains a typical signed JWT can decode and read its header and payload. Do not put passwords, private keys or other secrets in an ordinary JWT payload. Use appropriate encryption when confidentiality is required.']
      },
      {
        heading: 'Decoding is not verification',
        paragraphs: ["Reading a token does not establish that it is authentic, current or safe to trust. Verification requires checking the signature with the expected key and algorithm, then validating claims such as issuer, audience and expiration according to the application's rules."]
      }
    ],
    relatedToolHref: '/developer-tools#jwt-decoder',
    relatedLinks: [
      { title: 'JWT Decoder Online', href: '/jwt-decoder' },
      { title: 'Base64 Encoder / Decoder', href: '/base64-encoder' }
    ],
    faqs: [
      { question: 'Does a JWT always have three parts?', answer: 'A common signed JWT uses three dot-separated parts. Encrypted JWTs use a different five-part compact representation.' },
      { question: 'Does Base64URL encoding protect JWT data?', answer: 'No. It is an encoding, not encryption. A typical JWT payload can be decoded by anyone who has the token.' },
      { question: 'Does decoding a JWT verify its signature?', answer: 'No. Decoding only reads the encoded header and payload. A trusted verifier must validate the signature and relevant claims.' }
    ]
  },
  jwtDecoder: {
    title: 'JWT Decoder Online - Decode JWT Header & Payload | Bivzy Format',
    description: 'Decode a JWT header and payload online in your browser. Inspect token claims locally; signature verification is not performed.',
    keywords: 'JWT decoder online, decode JWT, JWT token decoder, inspect JWT claims',
    h1: 'JWT Decoder Online',
    mode: 'json',
    page: 'content',
    breadcrumbLabel: 'JWT Decoder',
    introduction: "Use the browser-based JWT decoder to inspect a token's header and payload while debugging API authentication. Paste a compact JWT to read its JSON sections locally; the token is not uploaded.",
    sections: [
      {
        heading: 'How to decode a JWT',
        paragraphs: ['A compact signed JWT contains a Base64URL-encoded header and payload separated by periods, followed by a signature section. The decoder reads and displays the JSON header and payload so you can inspect fields such as the algorithm, issuer and expiration claim.'],
        items: ['Paste the token into the JWT field.', 'Select Decode token.', 'Review the decoded header and payload.']
      },
      {
        heading: 'Security: decoding does not verify a token',
        paragraphs: ['This tool only decodes the header and payload. It does not verify the signature, validate claims or establish that a token is trustworthy. Treat decoded claims as untrusted input. Do not paste production tokens or credentials into tools unless you are authorized to handle them, even when processing occurs locally.']
      }
    ],
    relatedToolHref: '/developer-tools#jwt-decoder',
    relatedLinks: [
      { title: 'What Is a JWT?', href: '/what-is-jwt' },
      { title: 'Base64 Encoder / Decoder', href: '/base64-encoder' }
    ],
    faqs: [
      { question: 'Is my JWT sent to a server?', answer: 'No. The decoder processes the token in your browser.' },
      { question: 'Can this tool validate the signature?', answer: 'No. It displays decoded header and payload data only; it does not verify signatures or claims.' },
      { question: 'Why can I read the payload without a key?', answer: 'Typical signed JWT payloads are Base64URL encoded rather than encrypted. Encoding makes data portable, not confidential.' }
    ]
  },
  uuidVsGuid: {
    title: 'UUID vs GUID: What Is the Difference? | Bivzy Format',
    description: 'Compare UUID and GUID terminology, formats and common uses. Learn how they relate and generate a random version 4 identifier online.',
    keywords: 'UUID vs GUID, GUID vs UUID, UUID format, GUID format, version 4 UUID',
    h1: "UUID vs GUID: What's the Difference?",
    mode: 'json',
    page: 'content',
    breadcrumbLabel: 'UUID vs GUID',
    introduction: 'UUID (Universally Unique Identifier) and GUID (Globally Unique Identifier) generally refer to the same 128-bit identifier concept. GUID is widely used in Microsoft and .NET contexts, while UUID is the term used by the relevant standards.',
    sections: [
      {
        heading: 'Format and terminology',
        paragraphs: ['A familiar text representation has 32 hexadecimal digits grouped in an 8-4-4-4-12 pattern, for example 123e4567-e89b-42d3-a456-426614174000. The spelling, casing and surrounding braces can vary by software, but consumers should follow the format expected by their database, API or programming language.']
      },
      {
        heading: 'UUID versions',
        paragraphs: ["UUIDs can be produced using different version schemes, including random-based version 4 and time-ordered versions. The right choice depends on interoperability, ordering, privacy and system requirements. Bivzy's generator creates random version 4 identifiers using the browser's cryptographically secure random-number generator."]
      },
      {
        heading: 'When should I use one?',
        paragraphs: ['Use the identifier type and version supported by the systems you integrate with. In .NET, Guid is the built-in type and is commonly called a GUID; many other platforms and specifications use UUID.']
      }
    ],
    relatedToolHref: '/developer-tools#guid-generator',
    relatedLinks: [
      { title: 'Online GUID Generator', href: '/guid-generator' },
      { title: 'JWT Decoder Online', href: '/jwt-decoder' }
    ],
    faqs: [
      { question: 'Are UUID and GUID different?', answer: 'In most software contexts, GUID is a platform-specific name for a UUID-style 128-bit identifier. Check the exact format and version required by the system you use.' },
      { question: 'Is a UUID guaranteed to be unique?', answer: 'UUIDs are designed to make collisions extraordinarily unlikely for many applications, but uniqueness is not an absolute mathematical guarantee for every generation method.' },
      { question: 'Which UUID version does this generator create?', answer: 'The Bivzy GUID generator creates random version 4 identifiers using cryptographically secure browser randomness.' }
    ]
  },
  guidGenerator: {
    title: 'Online GUID Generator - Generate UUID v4 | Bivzy Format',
    description: 'Generate random version 4 GUIDs and UUIDs in your browser. Create up to 100 identifiers at once with no server upload.',
    keywords: 'online GUID generator, UUID generator, random GUID, UUID v4 generator',
    h1: 'Online GUID & UUID Generator',
    mode: 'json',
    page: 'content',
    breadcrumbLabel: 'GUID Generator',
    introduction: 'Generate random version 4 GUIDs (UUIDs) for development, test data, database records and prototypes. Identifiers are created in your browser using cryptographically secure randomness.',
    sections: [
      {
        heading: 'Generate GUIDs in a few steps',
        paragraphs: ['Choose how many identifiers to create (from 1 to 100), then generate and copy the results. Each value uses the familiar hexadecimal, hyphenated representation of a version 4 UUID.'],
        items: ['Open the GUID Generator.', 'Enter a count from 1 to 100.', 'Generate and copy the identifiers you need.']
      },
      {
        heading: 'Use generated identifiers appropriately',
        paragraphs: ['Version 4 GUIDs are useful when you need random identifiers, but they are not a substitute for authorization checks, sequential database keys or a dedicated secret-management design. Confirm the format and version required by your application before using generated values in production.']
      }
    ],
    relatedToolHref: '/developer-tools#guid-generator',
    relatedLinks: [
      { title: 'UUID vs GUID explained', href: '/uuid-vs-guid' },
      { title: 'Password Generator', href: '/password-generator' }
    ],
    faqs: [
      { question: 'How many GUIDs can I generate at once?', answer: 'The tool accepts a count from 1 to 100 per generation.' },
      { question: 'Are generated GUIDs uploaded?', answer: 'No. Generation happens in your browser and results are not uploaded.' },
      { question: 'Are these GUIDs suitable as passwords or API secrets?', answer: 'They are intended as version 4 identifiers, not as a general password or secret-management solution.' }
    ]
  },
  base64Encoder: {
    title: 'Base64 Encoder & Decoder Online | Bivzy Format',
    description: 'Encode text to Base64 or decode Base64 text in your browser. Supports Unicode text and keeps input on your device.',
    keywords: 'Base64 encoder online, Base64 decoder, encode text Base64, decode Base64 online',
    h1: 'Base64 Encoder & Decoder Online',
    mode: 'json',
    page: 'content',
    breadcrumbLabel: 'Base64 Encoder',
    introduction: 'Encode text as Base64 or decode Base64 text back to readable text with a browser-based utility. Conversion happens locally, including correct handling of Unicode text.',
    sections: [
      {
        heading: 'Encode or decode text',
        paragraphs: ['Choose Encode to convert text into Base64, or Decode to convert valid Base64 text back into its text representation. Copy the result for use in development, debugging or data interchange.'],
        items: ['Select Encode or Decode.', 'Enter the source text or Base64 value.', 'Run the conversion and copy the result.']
      },
      {
        heading: 'Base64 is not encryption',
        paragraphs: ['Base64 is a binary-to-text encoding, not a way to protect confidential information. Anyone can decode Base64 data. Avoid using it to conceal passwords, access tokens or other secrets.']
      }
    ],
    relatedToolHref: '/developer-tools#base64',
    relatedLinks: [
      { title: 'What Is a JWT?', href: '/what-is-jwt' },
      { title: 'JWT Decoder Online', href: '/jwt-decoder' }
    ],
    faqs: [
      { question: 'Does Base64 encrypt my text?', answer: 'No. Base64 encodes data so it can be represented as text; it provides no confidentiality.' },
      { question: 'Can I encode Unicode text?', answer: 'Yes. The tool supports Unicode text in the browser.' },
      { question: 'Is my input uploaded?', answer: 'No. Encoding and decoding happen locally in your browser.' }
    ]
  },
  passwordGenerator: {
    title: 'Secure Password Generator Online | Bivzy Format',
    description: 'Create a random password in your browser with adjustable length and character types. Generated locally using secure browser randomness.',
    keywords: 'secure password generator, random password generator, strong password online',
    h1: 'Secure Password Generator',
    mode: 'json',
    page: 'content',
    breadcrumbLabel: 'Password Generator',
    introduction: "Create a random password locally with a configurable length and character set. The generator uses the browser's cryptographically secure random-number generator rather than sending password data to a server.",
    sections: [
      {
        heading: 'Choose a length and character set',
        paragraphs: ['Set a length between 8 and 128 characters and choose whether to include lowercase letters, uppercase letters, numbers and symbols. Use a password manager to store unique passwords for each account.'],
        items: ['Choose a password length.', 'Select the character groups to include.', 'Generate the password and save it securely in a password manager.']
      },
      {
        heading: 'Password safety tips',
        paragraphs: ['Use a unique password for every account and prefer longer passwords when a service allows them. Never share passwords in messages or reuse a generated value across important accounts. Consider a passkey or multi-factor authentication where available.']
      }
    ],
    relatedToolHref: '/developer-tools#password-generator',
    relatedLinks: [
      { title: 'Online GUID Generator', href: '/guid-generator' },
      { title: 'All Developer Tools', href: '/developer-tools' }
    ],
    faqs: [
      { question: 'How long can a generated password be?', answer: 'You can choose a length from 8 to 128 characters.' },
      { question: 'Is the password sent to a server?', answer: 'No. The password is generated in your browser and is not uploaded.' },
      { question: 'Should I reuse a generated password?', answer: 'No. Use a different password for each account and store them in a trusted password manager.' }
    ]
  },
  qrCodeGenerator: {
    title: 'QR Code Generator Online - Create a QR Code | Bivzy Format',
    description: 'Create and download a QR code from text or a URL. QR generation runs locally in your browser with no upload.',
    keywords: 'QR code generator online, create QR code, URL QR code, free QR generator',
    h1: 'QR Code Generator Online',
    mode: 'json',
    page: 'content',
    breadcrumbLabel: 'QR Code Generator',
    introduction: 'Turn a URL or short text into a downloadable QR code directly in your browser. Scan the result with a QR reader to check that it contains the intended information before sharing it.',
    sections: [
      {
        heading: 'Create and download a QR code',
        paragraphs: ['Enter the URL or text you want the code to contain, generate the QR code, then download the PNG image. QR codes can make links and short information convenient to open on a phone.'],
        items: ['Enter a URL or text.', 'Generate the QR code.', 'Scan it to verify the destination, then download the PNG.']
      },
      {
        heading: 'Check the destination before sharing',
        paragraphs: ['A QR code can direct people to any encoded URL, including an unexpected or unsafe one. Verify the destination yourself and make it clear to others where a code leads, especially when printing or displaying it publicly.']
      }
    ],
    relatedToolHref: '/developer-tools#qr-code',
    relatedLinks: [
      { title: 'Unix Timestamp Converter', href: '/unix-timestamp-converter' },
      { title: 'All Developer Tools', href: '/developer-tools' }
    ],
    faqs: [
      { question: 'What can I put in a QR code?', answer: 'This tool creates QR codes from text or URLs.' },
      { question: 'Can I download the QR code?', answer: 'Yes. The generated code can be downloaded as a PNG image.' },
      { question: 'Is the QR content uploaded?', answer: 'No. The QR code is generated locally in your browser.' }
    ]
  },
  unixTimestampConverter: {
    title: 'Unix Timestamp Converter Online | Bivzy Format',
    description: 'Convert Unix timestamps to readable dates or dates to Unix time. Choose seconds or milliseconds and convert locally in your browser.',
    keywords: 'Unix timestamp converter, epoch converter, timestamp to date, date to Unix timestamp',
    h1: 'Unix Timestamp Converter',
    mode: 'json',
    page: 'content',
    breadcrumbLabel: 'Unix Timestamp Converter',
    introduction: 'Convert between Unix timestamps and human-readable dates in your browser. Choose seconds or milliseconds to match the units used by your API, log or database.',
    sections: [
      {
        heading: 'What is a Unix timestamp?',
        paragraphs: ['A Unix timestamp represents a point in time as a count of seconds or milliseconds from the Unix epoch, 1970-01-01T00:00:00Z. Confusing seconds with milliseconds is a common source of incorrect dates, so check the unit expected by your system.']
      },
      {
        heading: 'Convert a timestamp or date',
        paragraphs: ['Choose whether to convert a timestamp to a date or a date to a timestamp, select the appropriate unit, then enter the value. The converter handles the conversion locally in the browser.'],
        items: ['Select a conversion direction.', 'Choose seconds or milliseconds.', 'Enter a timestamp or date and review the result.']
      },
      {
        heading: 'Time zones and display',
        paragraphs: ["Unix timestamps refer to a moment relative to UTC. The displayed date may be shown in the browser's local time zone, so account for time-zone differences when comparing output with server logs."]
      }
    ],
    relatedToolHref: '/developer-tools#unix-timestamp',
    relatedLinks: [
      { title: 'QR Code Generator', href: '/qr-code-generator' },
      { title: 'Regex Tester', href: '/regex-tester' }
    ],
    faqs: [
      { question: 'What is the difference between seconds and milliseconds?', answer: 'Seconds count whole seconds from the epoch; milliseconds count thousandths of a second. Use the unit expected by your source system.' },
      { question: 'Why does the converted date look different on another computer?', answer: 'The timestamp represents a UTC-based moment, while the displayed date may use the local time zone.' },
      { question: 'Does conversion happen on a server?', answer: 'No. The conversion is performed in your browser.' }
    ]
  },
  regexTester: {
    title: 'Online Regex Tester - Test Regular Expressions | Bivzy Format',
    description: 'Test a regular expression against sample text in your browser and inspect matching results. No input is uploaded.',
    keywords: 'online regex tester, regular expression tester, regex test tool, test regex',
    h1: 'Online Regular Expression Tester',
    mode: 'json',
    page: 'content',
    breadcrumbLabel: 'Regex Tester',
    introduction: 'Check how a regular expression matches sample text with a browser-based regex tester. Use it to iterate on patterns for validation, searching and text processing before applying them in your code.',
    sections: [
      {
        heading: 'Test a regular expression',
        paragraphs: ['Enter a pattern and sample text to see matches and capture groups. Confirm the target language and regex flags in your application, because regular-expression syntax and behavior can vary between runtimes.'],
        items: ['Enter a regular expression.', 'Add sample text and select any needed flags.', 'Review the matches and refine the pattern.']
      },
      {
        heading: 'Validate with representative examples',
        paragraphs: ['Test both expected and unexpected input, including empty values and boundary cases. A pattern that matches a sample is not by itself proof that it is safe or appropriate for every production input.']
      }
    ],
    relatedToolHref: '/developer-tools#regex-tester',
    relatedLinks: [
      { title: 'Unix Timestamp Converter', href: '/unix-timestamp-converter' },
      { title: 'All Developer Tools', href: '/developer-tools' }
    ],
    faqs: [
      { question: 'Does the regex tester upload my text?', answer: 'No. Matching is performed in your browser.' },
      { question: 'Will a pattern behave identically in every programming language?', answer: 'Not necessarily. Regex syntax and features vary by language and runtime, so test against the engine used by your application.' },
      { question: 'What should I test beyond a successful match?', answer: 'Include expected and unexpected examples, empty strings, boundaries and other edge cases relevant to your application.' }
    ]
  }
} satisfies Record<string, SeoRouteData>;

export const routes: Routes = [
  { path: '', component: SeoRouteMarker, data: SEO_PAGES.home },
  { path: 'json-formatter', component: SeoRouteMarker, data: SEO_PAGES.json },
  { path: 'sql-formatter', component: SeoRouteMarker, data: SEO_PAGES.sql },
  { path: 'json-to-csharp', component: SeoRouteMarker, data: SEO_PAGES.csharp },
  { path: 'json-validator', component: SeoRouteMarker, data: SEO_PAGES.validator },
  { path: 'developer-tools', component: SeoRouteMarker, data: SEO_PAGES.tools },
  { path: 'what-is-jwt', component: SeoRouteMarker, data: SEO_PAGES.whatIsJwt },
  { path: 'jwt-decoder', component: SeoRouteMarker, data: SEO_PAGES.jwtDecoder },
  { path: 'uuid-vs-guid', component: SeoRouteMarker, data: SEO_PAGES.uuidVsGuid },
  { path: 'guid-generator', component: SeoRouteMarker, data: SEO_PAGES.guidGenerator },
  { path: 'base64-encoder', component: SeoRouteMarker, data: SEO_PAGES.base64Encoder },
  { path: 'password-generator', component: SeoRouteMarker, data: SEO_PAGES.passwordGenerator },
  { path: 'qr-code-generator', component: SeoRouteMarker, data: SEO_PAGES.qrCodeGenerator },
  { path: 'unix-timestamp-converter', component: SeoRouteMarker, data: SEO_PAGES.unixTimestampConverter },
  { path: 'regex-tester', component: SeoRouteMarker, data: SEO_PAGES.regexTester }
];
