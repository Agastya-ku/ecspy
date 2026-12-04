"use client";

import { useState } from 'react';
import { Save, Loader2, Bot, Plus, Trash2 } from 'lucide-react';

export default function PricingRulesPage() {
  const [saving, setSaving] = useState(false);
  
  // Hardcoded UI for MVP - In production this would sync with user_pricing_settings and pricing_rules
  const [mode, setMode] = useState('SEMI_AUTO');
  const [rules, setRules] = useState([
    { id: 1, type: 'NEVER_BELOW_COST', param: '0' },
    { id: 2, type: 'MINIMUM_MARGIN', param: '15%' },
    { id: 3, type: 'MATCH_LOWEST', param: '' }
  ]);

  const [toast, setToast] = useState<{message: string, type: 'success' | 'error'} | null>(null);

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleSave = async () => {
    setSaving(true);
    // Simulate API delay
    await new Promise(r => setTimeout(r, 800));
    setSaving(false);
    showToast("Smart rules saved successfully.", "success");
  };

  return (
    <div className="space-y-6 max-w-4xl pb-20">
      
      {/* Automation Mode */}
      <div className="bg-card border rounded-lg p-6 shadow-sm">
        <h2 className="text-lg font-semibold flex items-center gap-2 mb-4">
          <Bot className="w-5 h-5 text-primary" />
          Automation Mode
        </h2>
        <p className="text-sm text-muted-foreground mb-6">Determine how ECSpy handles pricing recommendations.</p>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <label className={`border rounded-lg p-4 cursor-pointer transition-colors ${mode === 'MANUAL' ? 'border-primary bg-primary/5 ring-1 ring-primary' : 'hover:bg-muted/50'}`}>
            <input type="radio" className="hidden" checked={mode === 'MANUAL'} onChange={() => setMode('MANUAL')} />
            <div className="font-semibold text-sm">Manual</div>
            <p className="text-xs text-muted-foreground mt-1">AI generates recommendations, but you must manually approve them.</p>
          </label>
          <label className={`border rounded-lg p-4 cursor-pointer transition-colors ${mode === 'SEMI_AUTO' ? 'border-primary bg-primary/5 ring-1 ring-primary' : 'hover:bg-muted/50'}`}>
            <input type="radio" className="hidden" checked={mode === 'SEMI_AUTO'} onChange={() => setMode('SEMI_AUTO')} />
            <div className="font-semibold text-sm flex items-center justify-between">Semi-Automatic <span className="bg-blue-100 text-blue-700 text-[10px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">Recommended</span></div>
            <p className="text-xs text-muted-foreground mt-1">Rules are enforced, recommendations are queued for bulk 1-click approval.</p>
          </label>
          <label className={`border rounded-lg p-4 cursor-pointer transition-colors ${mode === 'AUTO' ? 'border-primary bg-primary/5 ring-1 ring-primary' : 'hover:bg-muted/50'}`}>
            <input type="radio" className="hidden" checked={mode === 'AUTO'} onChange={() => setMode('AUTO')} />
            <div className="font-semibold text-sm">Fully Automatic</div>
            <p className="text-xs text-muted-foreground mt-1">AI changes prices automatically based on smart rules without intervention.</p>
          </label>
        </div>
      </div>

      {/* Constraints & Limits */}
      <div className="bg-card border rounded-lg p-6 shadow-sm">
        <h2 className="text-lg font-semibold mb-4">Safety Limits</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label className="text-sm font-medium mb-1 block">Maximum Daily Updates</label>
            <input type="number" defaultValue={100} className="w-full h-10 px-3 rounded-md border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/50" />
            <p className="text-xs text-muted-foreground mt-1">Prevent excessive price jitter.</p>
          </div>
          <div>
            <label className="text-sm font-medium mb-1 block">Maximum Discount</label>
            <input type="text" defaultValue="20%" className="w-full h-10 px-3 rounded-md border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/50" />
            <p className="text-xs text-muted-foreground mt-1">Never drop price more than this amount.</p>
          </div>
          <div className="flex items-center gap-2">
            <input type="checkbox" id="businessHours" className="w-4 h-4 rounded border-gray-300 text-primary" defaultChecked />
            <label htmlFor="businessHours" className="text-sm font-medium">Business Hours Only</label>
          </div>
          <div className="flex items-center gap-2">
            <input type="checkbox" id="holiday" className="w-4 h-4 rounded border-gray-300 text-primary" />
            <label htmlFor="holiday" className="text-sm font-medium">Holiday Mode (Pause Drops)</label>
          </div>
        </div>
      </div>

      {/* Smart Rules */}
      <div className="bg-card border rounded-lg p-6 shadow-sm">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-lg font-semibold">Global Smart Rules</h2>
            <p className="text-sm text-muted-foreground mt-1">These rules apply to all AI pricing decisions.</p>
          </div>
          <button className="flex items-center gap-2 text-sm font-medium text-primary hover:underline">
             <Plus className="w-4 h-4" /> Add Rule
          </button>
        </div>

        <div className="space-y-3">
          {rules.map((rule) => (
             <div key={rule.id} className="flex gap-4 items-center bg-muted/20 p-3 rounded-lg border">
                <select defaultValue={rule.type} className="flex-1 h-9 px-2 rounded border bg-background text-sm">
                  <option value="NEVER_BELOW_COST">Never sell below cost</option>
                  <option value="MINIMUM_MARGIN">Minimum Margin</option>
                  <option value="MATCH_LOWEST">Match Lowest Competitor</option>
                  <option value="UNDERCUT_BY">Undercut By</option>
                  <option value="FOLLOW_ONLY">Follow Specific Competitor</option>
                </select>
                {rule.type !== 'MATCH_LOWEST' && rule.type !== 'NEVER_BELOW_COST' && (
                  <input type="text" defaultValue={rule.param} className="w-24 h-9 px-2 rounded border bg-background text-sm" placeholder="Value" />
                )}
                <button onClick={() => setRules(rules.filter(r => r.id !== rule.id))} className="p-2 text-muted-foreground hover:text-destructive transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
             </div>
          ))}
        </div>
      </div>

      <div className="flex justify-end">
        <button 
          onClick={handleSave}
          disabled={saving}
          className="bg-primary text-primary-foreground px-6 py-2 rounded-md font-medium text-sm hover:bg-primary/90 flex items-center gap-2 transition-colors disabled:opacity-50"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Save Rules
        </button>
      </div>

      {toast && (
        <div className={`fixed bottom-4 right-4 px-6 py-3 rounded-lg shadow-lg text-sm font-medium animate-in slide-in-from-bottom-5 ${
          toast.type === 'error' ? 'bg-red-600 text-white' : 'bg-green-600 text-white'
        }`}>
          {toast.message}
        </div>
      )}
    </div>
  );
}
