import { Injectable } from '@angular/core';
import type { SqlLanguage } from 'sql-formatter';

@Injectable({ providedIn: 'root' })
export class FormatterService {
  formatJson(input: string): string {
    return JSON.stringify(JSON.parse(input), null, 2);
  }

  minifyJson(input: string): string {
    return JSON.stringify(JSON.parse(input));
  }

  async formatSql(input: string, dialect: SqlLanguage): Promise<string> {
    const { format } = await import('sql-formatter');
    const formatted = format(input, { language: dialect });
    return formatted.trim() ? formatted : input.trim();
  }

  minifySql(sql: string): string {
    let output = '';
    for (let index = 0; index < sql.length;) {
      if (sql.startsWith('--', index)) {
        index += 2;
        while (index < sql.length && sql[index] !== '\n' && sql[index] !== '\r') index++;
        continue;
      }
      if (sql.startsWith('/*', index)) {
        index += 2;
        let depth = 1;
        while (index < sql.length && depth > 0) {
          if (sql.startsWith('/*', index)) {
            depth++;
            index += 2;
          } else if (sql.startsWith('*/', index)) {
            depth--;
            index += 2;
          } else {
            index++;
          }
        }
        continue;
      }

      const character = sql[index];
      if (character === "'" || character === '"' || character === '`') {
        output += character;
        index++;
        while (index < sql.length) {
          output += sql[index];
          if (sql[index] === character) {
            if (sql[index + 1] === character) {
              output += sql[++index];
              index++;
              continue;
            }
            index++;
            break;
          }
          index++;
        }
        continue;
      }
      if (character === '[') {
        output += '[';
        index++;
        while (index < sql.length) {
          output += sql[index];
          if (sql[index] === ']') {
            index++;
            break;
          }
          index++;
        }
        continue;
      }
      if (/\s/.test(character)) {
        if (output && !/\s$/.test(output) && !/[([,.;]\s*$/.test(output)) {
          output += ' ';
        }
        index++;
        continue;
      }
      output += character;
      index++;
    }

    return output
      .replace(/\s+/g, ' ')
      .replace(/\s+([),;])/g, '$1')
      .replace(/([(,])\s+/g, '$1')
      .replace(/\s+([.=])/g, '$1')
      .replace(/([.=])\s+/g, '$1')
      .trim();
  }

  convertJsonToCSharp(input: string, useJsonPropertyName: boolean): string {
    const parsed: unknown = JSON.parse(input);
    const classNames = new Set<string>();
    const classes: string[] = [];
    const rootObject = Array.isArray(parsed)
      ? this.mergeObjects(parsed)
      : parsed;
    if (!this.isRecord(rootObject)) {
      throw new Error('JSON root must be an object or array of objects.');
    }

    this.generateClass('RootObject', rootObject, classes, classNames, useJsonPropertyName);
    const header = useJsonPropertyName
      ? 'using System;\nusing System.Collections.Generic;\nusing System.Text.Json.Serialization;\n\n'
      : 'using System;\nusing System.Collections.Generic;\n\n';
    return header + classes.reverse().join('\n\n');
  }

  private generateClass(
    className: string,
    value: Record<string, unknown>,
    classes: string[],
    classNames: Set<string>,
    useJsonPropertyName: boolean): string {
    const uniqueName = this.getUniqueClassName(className, classNames);
    const lines = [`public class ${uniqueName}`, `{`];
    const propertyNames = new Set<string>();

    for (const [key, item] of Object.entries(value)) {
      let propertyName = this.toPascalCase(key);
      while (propertyNames.has(propertyName)) propertyName += 'Property';
      propertyNames.add(propertyName);
      const csharpType = this.resolveCSharpType(
        propertyName,
        item,
        classes,
        classNames,
        useJsonPropertyName);
      if (useJsonPropertyName) {
        const escapedKey = key.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
        lines.push(`    [JsonPropertyName("${escapedKey}")]`);
      }
      lines.push(`    public ${csharpType} ${propertyName} { get; set; }`, '');
    }

    if (lines[lines.length - 1] === '') lines.pop();
    lines.push('}');
    classes.push(lines.join('\n'));
    return uniqueName;
  }

  private resolveCSharpType(
    propertyName: string,
    value: unknown,
    classes: string[],
    classNames: Set<string>,
    useJsonPropertyName: boolean): string {
    if (value === null) return 'object?';
    if (typeof value === 'boolean') return 'bool';
    if (typeof value === 'number') {
      return Number.isInteger(value) ? (value > 2147483647 ? 'long' : 'int') : 'decimal';
    }
    if (typeof value === 'string') {
      return /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})?)?$/.test(value)
        ? 'DateTime'
        : 'string';
    }
    if (Array.isArray(value)) {
      const nonNullItems = value.filter(item => item !== null);
      if (!nonNullItems.length) return 'List<object>';
      const firstItem = nonNullItems[0];
      if (this.isRecord(firstItem)) {
        const merged = this.mergeObjects(nonNullItems);
        const singularName = propertyName.endsWith('s') && propertyName.length > 1
          ? propertyName.slice(0, -1)
          : `${propertyName}Item`;
        const generatedName = this.generateClass(
          singularName,
          merged,
          classes,
          classNames,
          useJsonPropertyName);
        return `List<${generatedName}>`;
      }
      const itemTypes = new Set(nonNullItems.map(item =>
        this.resolveCSharpType(
          propertyName,
          item,
          classes,
          classNames,
          useJsonPropertyName)));
      return itemTypes.size === 1
        ? `List<${Array.from(itemTypes)[0]}>`
        : 'List<object>';
    }
    if (this.isRecord(value)) {
      return this.generateClass(
        propertyName,
        value,
        classes,
        classNames,
        useJsonPropertyName);
    }
    return 'object';
  }

  private mergeObjects(items: unknown[]): Record<string, unknown> {
    const merged: Record<string, unknown[]> = {};
    for (const item of items) {
      if (!this.isRecord(item)) continue;
      for (const [key, value] of Object.entries(item)) {
        (merged[key] ??= []).push(value);
      }
    }

    const result: Record<string, unknown> = {};
    for (const [key, values] of Object.entries(merged)) {
      result[key] = values.every(value => value === null)
        ? null
        : this.mergeSampleValues(values.filter(value => value !== null));
    }
    return result;
  }

  private mergeSampleValues(values: unknown[]): unknown {
    if (!values.length) return null;
    const first = values[0];
    if (Array.isArray(first)) {
      return values.reduce<unknown[]>((combined, value) =>
        combined.concat(Array.isArray(value) ? value : [value]), []);
    }
    if (this.isRecord(first)) {
      return this.mergeObjects(values);
    }
    return first;
  }

  private getUniqueClassName(className: string, classNames: Set<string>): string {
    if (!classNames.has(className)) {
      classNames.add(className);
      return className;
    }
    let suffix = 2;
    let candidate = `${className}${suffix}`;
    while (classNames.has(candidate)) {
      suffix++;
      candidate = `${className}${suffix}`;
    }
    classNames.add(candidate);
    return candidate;
  }

  private toPascalCase(value: string): string {
    const cleaned = value
      .replace(/[^a-zA-Z0-9]+(.)/g, (_, character: string) => character.toUpperCase())
      .replace(/[^a-zA-Z0-9]/g, '');
    if (!cleaned) return 'Property';
    const result = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
    return /^\d/.test(result) ? `Prop${result}` : result;
  }

  private isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
  }
}
