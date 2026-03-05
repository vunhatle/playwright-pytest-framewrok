import fs from 'fs';
import path from 'path';
import csv from 'csv-parser';

/**
 * Interface for data-driven test data
 */
export interface TestData {
  [key: string]: string | number | boolean;
}

/**
 * Read CSV file and parse data
 */
export async function readCSVFile(filePath: string): Promise<TestData[]> {
  return new Promise((resolve, reject) => {
    const results: TestData[] = [];
    const absolutePath = path.resolve(filePath);

    if (!fs.existsSync(absolutePath)) {
      reject(new Error(`CSV file not found: ${absolutePath}`));
      return;
    }

    fs.createReadStream(absolutePath)
      .pipe(csv())
      .on('data', (data: TestData) => {
        // Convert string numbers to actual numbers
        const convertedData: TestData = {};
        Object.entries(data).forEach(([key, value]) => {
          const trimmedValue = String(value).trim();
          // Try to convert to number
          if (/^-?\d+\.?\d*$/.test(trimmedValue)) {
            convertedData[key] = Number(trimmedValue);
          }
          // Try to convert to boolean
          else if (trimmedValue.toLowerCase() === 'true') {
            convertedData[key] = true;
          } else if (trimmedValue.toLowerCase() === 'false') {
            convertedData[key] = false;
          }
          // Keep as string
          else {
            convertedData[key] = trimmedValue;
          }
        });
        results.push(convertedData);
      })
      .on('end', () => {
        resolve(results);
      })
      .on('error', (error: Error) => {
        reject(new Error(`Error reading CSV file: ${error.message}`));
      });
  });
}

/**
 * Get test data from CSV with filtering
 */
export async function getTestData(
  filePath: string,
  filterKey?: string,
  filterValue?: string | number
): Promise<TestData[]> {
  const data = await readCSVFile(filePath);
  
  if (!filterKey || filterValue === undefined) {
    return data;
  }

  return data.filter((item) => item[filterKey] === filterValue);
}

/**
 * Parse test case IDs from CSV
 */
export function parseTestCaseIds(data: TestData[]): string[] {
  return data
    .map((item) => item.testCaseId as string | undefined)
    .filter((id): id is string => Boolean(id));
}

/**
 * Group data by a specific key
 */
export function groupDataByKey(
  data: TestData[],
  key: string
): Map<string, TestData[]> {
  const grouped = new Map<string, TestData[]>();
  
  data.forEach((item) => {
    const groupKey = String(item[key]);
    if (!grouped.has(groupKey)) {
      grouped.set(groupKey, []);
    }
    grouped.get(groupKey)!.push(item);
  });
  
  return grouped;
}

/**
 * Get unique values from a column
 */
export function getUniqueColumnValues(data: TestData[], key: string): (string | number | boolean)[] {
  return Array.from(new Set(data.map((item) => item[key])));
}
