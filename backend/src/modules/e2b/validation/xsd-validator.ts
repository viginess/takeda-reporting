import { validateXML } from 'xmllint-wasm';
import fs from 'fs';
import path from 'path';

let cachedSchemas: { fileName: string; contents: string }[] | null = null;

export function resolveSchemasDir(baseDir: string): string {
  let schemasDir = path.resolve(baseDir, '..', 'schemas');
  if (!fs.existsSync(schemasDir)) {
    const fallbackDir = path.resolve(process.cwd(), 'src/modules/e2b/schemas');
    if (fs.existsSync(fallbackDir)) {
      schemasDir = fallbackDir;
    }
  }
  return schemasDir;
}

export function loadSchemaFiles(schemasDir: string): { fileName: string; contents: string }[] {
  if (cachedSchemas) {
    return [...cachedSchemas];
  }

  const schemaFiles: { fileName: string; contents: string }[] = [];
  const getFilesRecursively = (dir: string) => {
    const items = fs.readdirSync(dir);
    for (const item of items) {
      const fullPath = path.join(dir, item);
      if (fs.statSync(fullPath).isDirectory()) {
        getFilesRecursively(fullPath);
      } else if (item.endsWith('.xsd')) {
        let contents = fs.readFileSync(fullPath, 'utf8');
        contents = contents.replace(
          /schemaLocation="(?:\.\.\/|\.\/)?(?:coreschemas|messageschemas|multicacheschemas)\/([^"]+)"/g,
          'schemaLocation="$1"'
        );
        schemaFiles.push({ fileName: path.basename(item), contents });
      }
    }
  };
  getFilesRecursively(schemasDir);
  cachedSchemas = [...schemaFiles];
  return schemaFiles;
}

export function normalizeXsdError(e: any): { message: string; type: string } {
  let rawMsg = 'Unknown validation error';

  if (typeof e === 'string' && e.trim()) {
    rawMsg = e;
  } else if (e && typeof e === 'object') {
    rawMsg =
      (typeof e.message === 'string' && e.message.trim() ? e.message : null) ||
      (typeof e.text === 'string' && e.text.trim() ? e.text : null) ||
      (typeof e.toString === 'function' && e.toString() !== '[object Object]' ? e.toString() : null) ||
      (Object.keys(e).length > 0 ? JSON.stringify(e) : 'Unknown validation error');
  }

  let readable = rawMsg
    .replace(/\{urn:hl7-org:v3\}/g, '')
    .replace('Schemas validity error : ', '')
    .trim();

  const unexpectedMatch = readable.match(
    /Element '([^']+)': This element is not expected\. Expected is one of \( ([^)]+) \)/
  );
  if (unexpectedMatch) {
    readable = `The XML tag <${unexpectedMatch[1]}> is in the wrong order or invalid here. The HL7 schema strictly expects one of: [ ${unexpectedMatch[2].replace(/,/g, ', ')} ]`;
  }

  const missingMatch = readable.match(
    /Element '([^']+)': Missing child element\(s\)\. Expected is one of \( ([^)]+) \)/
  );
  if (missingMatch) {
    readable = `The XML tag <${missingMatch[1]}> is missing required children. It strictly requires one of these tags inside it: [ ${missingMatch[2].replace(/,/g, ', ')} ]`;
  }

  return {
    message: `(Readable) ${readable}\n(Raw Error) ${rawMsg}`,
    type: e?.type || 'schema',
  };
}

export async function runXsdSchemaValidation(xml: string, schemasDir: string) {
  const schemaFiles = loadSchemaFiles(schemasDir);

  if (schemaFiles.length < 50) {
    return {
      errorResult: {
        valid: false,
        errors: [{ message: `Incomplete schema load. Only ${schemaFiles.length} schemas detected.`, type: 'config' }],
      },
    };
  }

  const rootSchemaName = 'MCCI_IN200100UV01.xsd';
  const rootSchema =
    schemaFiles.find((f) => f.fileName === rootSchemaName) ||
    schemaFiles.find((f) => f.fileName.includes('MCCI_IN200100UV01'));

  if (!rootSchema) {
    return {
      errorResult: {
        valid: false,
        errors: [{ message: `Root schema ${rootSchemaName} not found in the schemas directory.`, type: 'config' }],
      },
    };
  }

  const result = await validateXML({
    xml: xml
      .replace(/xsi:schemaLocation="[^"]*"/g, '')
      .replace(/xsi:noNamespaceSchemaLocation="[^"]*"/g, ''),
    schema: rootSchema,
    preload: schemaFiles,
    extension: 'schema',
  });

  return { result };
}
