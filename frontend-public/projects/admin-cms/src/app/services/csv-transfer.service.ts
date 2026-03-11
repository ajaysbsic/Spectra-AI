import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class CsvTransferService {
  parseCsv(content: string): string[][] {
    const rows: string[][] = [];
    let row: string[] = [];
    let value = '';
    let inQuotes = false;

    for (let index = 0; index < content.length; index += 1) {
      const char = content[index];
      const nextChar = content[index + 1];

      if (char === '"') {
        if (inQuotes && nextChar === '"') {
          value += '"';
          index += 1;
        } else {
          inQuotes = !inQuotes;
        }
        continue;
      }

      if (char === ',' && !inQuotes) {
        row.push(value);
        value = '';
        continue;
      }

      if ((char === '\n' || char === '\r') && !inQuotes) {
        if (char === '\r' && nextChar === '\n') {
          index += 1;
        }

        row.push(value);
        if (row.some((cell) => cell.length > 0)) {
          rows.push(row);
        }
        row = [];
        value = '';
        continue;
      }

      value += char;
    }

    if (value.length > 0 || row.length > 0) {
      row.push(value);
      if (row.some((cell) => cell.length > 0)) {
        rows.push(row);
      }
    }

    return rows;
  }

  toCsv(rows: string[][]): string {
    return rows
      .map((row) =>
        row
          .map((value) => {
            const normalized = `${value ?? ''}`;
            if (normalized.includes('"') || normalized.includes(',') || normalized.includes('\n')) {
              return `"${normalized.replaceAll('"', '""')}"`;
            }
            return normalized;
          })
          .join(',')
      )
      .join('\n');
  }

  downloadCsv(filename: string, rows: string[][]): void {
    const csv = this.toCsv(rows);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  fileToText(file: File): Promise<string> {
    return file.text();
  }
}
