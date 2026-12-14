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

export type SeoPageKey = 'home' | 'json' | 'sql' | 'csharp' | 'validator' | 'tools';

export interface SeoRouteData {
  title: string;
  description: string;
  h1: string;
  mode: 'json' | 'sql' | 'csharp';
  page: SeoPageKey;
  breadcrumbLabel: string;
  introduction: string;
  features?: string[];
  benefitsHeading?: string;
  benefits?: string[];
  stepsHeading?: string;
  steps?: string[];
  supportedItems?: string[];
  faqs?: SeoFaq[];
  whyText?: string;
}

export const SEO_PAGES: Record<SeoPageKey, SeoRouteData> = {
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
  }
};

export const routes: Routes = [
  { path: '', component: SeoRouteMarker, data: SEO_PAGES.home },
  { path: 'json-formatter', component: SeoRouteMarker, data: SEO_PAGES.json },
  { path: 'sql-formatter', component: SeoRouteMarker, data: SEO_PAGES.sql },
  { path: 'json-to-csharp', component: SeoRouteMarker, data: SEO_PAGES.csharp },
  { path: 'json-validator', component: SeoRouteMarker, data: SEO_PAGES.validator },
  { path: 'developer-tools', component: SeoRouteMarker, data: SEO_PAGES.tools }
];
