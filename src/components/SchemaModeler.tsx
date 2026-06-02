import { useState } from "react";
import { DatabaseSchema, SchemaField } from "../types";
import { Database, Plus, Trash2, Code2, Sparkles, Clipboard, CheckCircle, HelpCircle } from "lucide-react";

interface SchemaModelerProps {
  schemas: DatabaseSchema[];
  loading: boolean;
  onAddSchema: (name: string, fields: SchemaField[]) => Promise<void>;
  onDeleteSchema: (id: string) => Promise<void>;
  onAskGemini: (prompt: string, contextType: string) => Promise<string>;
}

export default function SchemaModeler({
  schemas,
  loading,
  onAddSchema,
  onDeleteSchema,
  onAskGemini
}: SchemaModelerProps) {
  const [schemaName, setSchemaName] = useState("");
  const [fields, setFields] = useState<SchemaField[]>([
    { name: "title", type: "String", required: true, unique: false }
  ]);
  const [activeSchemaId, setActiveSchemaId] = useState<string | null>(null);

  // Field construction state
  const [newFieldName, setNewFieldName] = useState("");
  const [newFieldType, setNewFieldType] = useState<SchemaField["type"]>("String");
  const [newRequired, setNewRequired] = useState(false);
  const [newUnique, setNewUnique] = useState(false);

  // AI response state
  const [geminiResult, setGeminiResult] = useState("");
  const [generatingAI, setGeneratingAI] = useState(false);
  const [copied, setCopied] = useState(false);

  // Field manipulation helpers
  const handleAddField = () => {
    if (!newFieldName.trim()) return;
    // Prevent duplicate field names
    if (fields.some(f => f.name.toLowerCase() === newFieldName.trim().toLowerCase())) return;

    setFields([...fields, {
      name: newFieldName.trim(),
      type: newFieldType,
      required: newRequired,
      unique: newUnique
    }]);

    setNewFieldName("");
    setNewRequired(false);
    setNewUnique(false);
  };

  const handleRemoveField = (index: number) => {
    setFields(fields.filter((_, i) => i !== index));
  };

  const handleSaveSchema = async () => {
    if (!schemaName.trim() || fields.length === 0) return;
    try {
      await onAddSchema(schemaName.trim(), fields);
      setSchemaName("");
      setFields([{ name: "title", type: "String", required: true, unique: false }]);
    } catch (err) {
      console.error(err);
    }
  };

  // Mongoose schema generation code string
  const generateMongooseCode = (name: string, schemaFields: SchemaField[]) => {
    const formattedFields = schemaFields.map(f => {
      let fieldOptions = `type: ${f.type}`;
      if (f.required) fieldOptions += `, required: true`;
      if (f.unique) fieldOptions += `, unique: true`;
      return `  ${f.name}: { ${fieldOptions} }`;
    }).join(",\n");

    const camelModel = name.charAt(0).toUpperCase() + name.slice(1);
    const snakePlural = name.toLowerCase() + "s";

    return `const mongoose = require('mongoose');

const ${camelModel}Schema = new mongoose.Schema({
${formattedFields}
}, { timestamps: true });

module.exports = mongoose.model('${camelModel}', ${camelModel}Schema);`;
  };

  const handleCopyToClipboard = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleGeminiOptimize = async (schema: DatabaseSchema) => {
    try {
      setGeneratingAI(true);
      setGeminiResult("");
      const schemaCode = generateMongooseCode(schema.name, schema.fields);
      const prompt = `Write an optimized MERN stack context for the Mongoose model '${schema.name}'.
Produce three things:
1. Complete validation middleware using Joi or Express-Validator based on this schema:
${schemaCode}
2. A list of index optimizations for performance.
3. Three distinct mock JSON seed datasets that fit this schema definition perfectly.`;

      const result = await onAskGemini(prompt, "schema");
      setGeminiResult(result);
    } catch (err: any) {
      setGeminiResult("Failed to query Gemini API: " + err.message);
    } finally {
      setGeneratingAI(false);
    }
  };

  // Select active schema to inspect/optimize
  const selectedSchema = schemas.find(s => s.id === activeSchemaId) || schemas[0];

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl h-full flex flex-col">
      <div className="mb-5">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <Database className="w-5 h-5 text-emerald-400" />
          MDB Schemator (Visual Node)
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Simulate, define and visual-build standard Mongoose model schemas inside Express setups.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1">
        {/* Visual Builder Console */}
        <div className="lg:col-span-5 space-y-4 border-r border-slate-800/85 pr-0 lg:pr-6 flex flex-col">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Schema Designer</h3>
          
          <div className="space-y-3">
            <div>
              <label className="block text-2xs uppercase tracking-wider font-semibold text-slate-500 mb-1">Model Name</label>
              <input
                type="text"
                placeholder="e.g. BlogPost"
                value={schemaName}
                onChange={(e) => setSchemaName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-850 focus:border-emerald-500 focus:outline-none rounded-lg px-2.5 py-1.5 text-xs text-slate-100 transition-all font-mono"
              />
            </div>

            {/* Fields List */}
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-850 max-h-[160px] overflow-y-auto space-y-2">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Configuring Attributes ({fields.length})</span>
              {fields.map((f, i) => (
                <div key={i} className="flex items-center justify-between text-2xs bg-slate-900 p-1.5 px-2.5 rounded-lg border border-slate-850">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-emerald-400">{f.name}</span>
                    <span className="text-slate-500 font-mono">({f.type})</span>
                    {f.required && <span className="text-[9px] bg-emerald-500/10 text-emerald-400 px-1 rounded">REQ</span>}
                    {f.unique && <span className="text-[9px] bg-indigo-500/10 text-indigo-400 px-1 rounded">UNI</span>}
                  </div>
                  <button onClick={() => handleRemoveField(i)} className="text-slate-500 hover:text-rose-400 transition-all">
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>

            {/* Add Field Inputs */}
            <div className="bg-slate-950/40 p-3 border border-slate-850 rounded-xl space-y-2">
              <span className="text-2xs font-semibold text-slate-400">Add Schema Field</span>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="field_name"
                  value={newFieldName}
                  onChange={(e) => setNewFieldName(e.target.value)}
                  className="bg-slate-900 border border-slate-800 focus:border-emerald-500 focus:outline-none rounded px-2 py-1 text-2xs font-mono text-slate-100 placeholder:text-slate-600"
                />
                <select
                  value={newFieldType}
                  onChange={(e) => setNewFieldType(e.target.value as any)}
                  className="bg-slate-900 border border-slate-800 focus:outline-none rounded px-2 py-1 text-2xs font-mono text-slate-300"
                >
                  <option value="String">String</option>
                  <option value="Number">Number</option>
                  <option value="Boolean">Boolean</option>
                  <option value="Date">Date</option>
                  <option value="ObjectId">ObjectId</option>
                  <option value="Array">Array</option>
                </select>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex gap-4">
                  <label className="flex items-center gap-1 text-[11px] text-slate-400 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={newRequired}
                      onChange={(e) => setNewRequired(e.target.checked)}
                      className="accent-emerald-500"
                    />
                    Required
                  </label>
                  <label className="flex items-center gap-1 text-[11px] text-slate-400 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={newUnique}
                      onChange={(e) => setNewUnique(e.target.checked)}
                      className="accent-emerald-500"
                    />
                    Unique
                  </label>
                </div>
                <button
                  type="button"
                  onClick={handleAddField}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-200 text-[10px] font-bold py-1 px-2.5 rounded flex items-center gap-1 transition-all"
                >
                  <Plus className="w-3 h-3" /> Add Attr
                </button>
              </div>
            </div>

            <button
              onClick={handleSaveSchema}
              disabled={!schemaName.trim() || fields.length === 0}
              className="w-full bg-emerald-600 hover:bg-emerald-550 active:bg-emerald-750 disabled:opacity-50 text-white text-xs font-semibold py-2 rounded-lg transition-all"
            >
              Save Schema To Collections
            </button>
          </div>

          {/* Saved Schemas Select */}
          <div className="flex-1 flex flex-col justify-end pt-3">
            <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1.5 flex items-center justify-between">
              <span>Saved Document Schemas ({schemas.length})</span>
            </span>
            <div className="space-y-1.5 overflow-y-auto max-h-[140px] bg-slate-950/40 p-2 border border-slate-850/80 rounded-xl">
              {schemas.map(s => (
                <div
                  key={s.id}
                  onClick={() => setActiveSchemaId(s.id)}
                  className={`flex items-center justify-between p-2 rounded-lg cursor-pointer transition-all ${selectedSchema?.id === s.id ? 'bg-slate-800/80 border border-slate-700 text-white' : 'hover:bg-slate-900 border border-transparent text-slate-400 hover:text-slate-200'}`}
                >
                  <span className="text-2xs font-mono font-medium">{s.name}Schema ({s.fields.length} attributes)</span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (activeSchemaId === s.id) setActiveSchemaId(null);
                      onDeleteSchema(s.id);
                    }}
                    className="p-0.5 text-slate-500 hover:text-rose-400 rounded hover:bg-rose-500/10 transition-colors"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
              {schemas.length === 0 && (
                <div className="text-center py-4 text-slate-600 text-2xs">Zero model schemas tracked. Create the design above.</div>
              )}
            </div>
          </div>
        </div>

        {/* Generated Boilerplate & AI optimization */}
        <div className="lg:col-span-7 flex flex-col h-full space-y-4">
          {selectedSchema ? (
            <div className="flex flex-col flex-1 space-y-4">
              {/* Code outputs */}
              <div className="bg-slate-950 rounded-xl border border-slate-850 flex flex-col p-4 relative flex-1">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-300 font-mono">
                    <Code2 className="w-4 h-4 text-emerald-400" />
                    mongoose.models.{selectedSchema.name}.ts
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleGeminiOptimize(selectedSchema)}
                      disabled={generatingAI}
                      className="p-1 px-2 text-[10px] bg-emerald-600/35 hover:bg-emerald-600/50 text-emerald-300 pointer font-bold rounded flex items-center gap-1.5 disabled:opacity-50 border border-emerald-500/10 transition-all font-sans"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      {generatingAI ? "Architecting..." : "Joi Validations & Seeds (Gemini AI)"}
                    </button>
                    <button
                      onClick={() => handleCopyToClipboard(generateMongooseCode(selectedSchema.name, selectedSchema.fields))}
                      className="p-1 px-2 text-[10px] bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 font-bold rounded flex items-center gap-1 transition-all"
                    >
                      {copied ? <CheckCircle className="w-3 h-3 text-emerald-400" /> : <Clipboard className="w-3 h-3" />}
                      {copied ? "Copied" : "Copy"}
                    </button>
                  </div>
                </div>

                {/* Code viewport */}
                <pre className="flex-1 bg-slate-950 font-mono text-[11px] text-emerald-200 overflow-auto p-2 rounded max-h-[170px] border border-slate-900/80 leading-relaxed">
                  <code>{generateMongooseCode(selectedSchema.name, selectedSchema.fields)}</code>
                </pre>
              </div>

              {/* AI generated assets box */}
              <div className="bg-slate-950 rounded-xl border border-slate-850 p-4 flex flex-col h-[200px] overflow-hidden">
                <div className="flex items-center gap-2 mb-2">
                  <Sparkles className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs font-bold text-slate-300 uppercase tracking-widest">Compiler Assistant Output</span>
                  {generatingAI && <span className="text-2xs text-emerald-400 animate-pulse font-medium flex items-center gap-1">● analyzing structure...</span>}
                </div>

                <div className="flex-1 overflow-y-auto text-2xs text-slate-400 font-mono bg-slate-900/60 p-2.5 border border-slate-900 rounded leading-relaxed whitespace-pre-wrap">
                  {geminiResult ? (
                    geminiResult
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-center text-slate-600">
                      <HelpCircle className="w-6 h-6 mb-1.5" />
                      <p>Click "Joi Validations & Seeds (Gemini AI)" above to leverage full-stack reasoning models to auto-write custom middlewares, indexes, and test databases.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center border border-dashed border-slate-800 rounded-2xl p-6 bg-slate-950/10">
              <Database className="w-8 h-8 text-slate-700 mb-2" />
              <span className="text-slate-500 font-medium text-xs">No active models selected</span>
              <p className="text-2xs text-slate-600 text-center max-w-sm mt-1">
                Construct and save a Mongoose model schema in the visual console to compile configuration assets.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
