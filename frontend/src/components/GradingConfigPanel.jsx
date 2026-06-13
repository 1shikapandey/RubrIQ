import React, { useState, useEffect } from 'react';

const GradingConfigPanel = ({ config, setConfig }) => {
    const [activeTab, setActiveTab] = useState('keywords_concepts');

    // Default configuration structure if missing
    useEffect(() => {
        if (!config.rubricType) {
            setConfig({
                rubricType: 'advanced', // 'advanced', 'ai_assisted'
                // Common/Advanced
                concepts: [],
                keywords: [],
                strictness: 50, // 0-100
                partialCredit: { strategy: 'linear', minCorrectness: 20 },
                lengthConstraints: { minWords: 10, expectedWords: 100, maxWords: 500, penaltyVerbosity: false },
                structure: { definition: false, example: false, conclusion: false },
                language: { importance: 20, ignoreGrammar: false },
                difficulty: 'medium',
                // STEM specific (now merged into Advanced)
                stemLogic: '',
                stemTerminology: [],
                stemEdgeCase: false,
                stemBrevity: false,
                // Enabled Features Toggles
                enabledFeatures: {
                    concepts: false,
                    keywords: false,
                    strictness: false,
                    partial: false,
                    length: false,
                    structure: false,
                    language: false,
                    technical: false
                },
                // AI-Assisted specific
                aiPrompt: ''
            });
        }
    }, [config.rubricType, setConfig, config]);

    const addConcept = () => {
        const newConcept = { id: Date.now(), text: '', weight: 10, mandatory: false };
        setConfig({ ...config, concepts: [...(config.concepts || []), newConcept] });
    };

    const updateConcept = (id, field, value) => {
        const updated = config.concepts.map(c => c.id === id ? { ...c, [field]: value } : c);
        setConfig({ ...config, concepts: updated });
    };

    const removeConcept = (id) => {
        setConfig({ ...config, concepts: config.concepts.filter(c => c.id !== id) });
    };

    const addKeyword = () => {
        setConfig({ ...config, keywords: [...(config.keywords || []), { id: Date.now(), text: '', importance: 'medium' }] });
    };

    const updateKeyword = (id, field, value) => {
        setConfig({ ...config, keywords: config.keywords.map(k => k.id === id ? { ...k, [field]: value } : k) });
    };

    const toggleFeature = (feature) => {
        const currentEnabled = config.enabledFeatures || { concepts: false, keywords: false, strictness: false, partial: false, length: false, structure: false, language: false, technical: false };
        setConfig({
            ...config,
            enabledFeatures: {
                ...currentEnabled,
                [feature]: !currentEnabled[feature]
            }
        });
    };

    const renderSidebar = () => {
        const enabled = config.enabledFeatures || { concepts: false, keywords: false, strictness: false, partial: false, length: false, structure: false, language: false, technical: false };

        return (
            <div className="w-full md:w-[280px] bg-white border-r flex flex-col p-4 space-y-2">
                {[
                    { id: 'keywords_concepts', label: 'Keywords & Concepts', f1: 'keywords', f2: 'concepts' },
                    { id: 'strictness_credit', label: 'Strictness & Credit', f1: 'strictness', f2: 'partial' },
                    { id: 'length_structure', label: 'Length & Structure', f1: 'length', f2: 'structure' },
                    { id: 'language_technical', label: 'Language & Technical Evaluation', f1: 'language', f2: 'technical' }
                ].map(tab => {
                    const isGroupOn = enabled[tab.f1] !== false || enabled[tab.f2] !== false;
                    return (
                        <div
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center justify-between px-4 py-4 rounded-xl transition-colors cursor-pointer ${activeTab === tab.id ? 'bg-[#e9e9e9] text-[#1c1c1c] shadow-sm border border-[#d1d1d1]' : 'text-[#3c3c3c] hover:bg-[#f1f1f1]'}`}
                        >
                            <span className="font-medium text-sm text-left leading-tight pr-2">{tab.label}</span>
                            {/* Toggle Switch */}
                            <div
                                className={`w-9 h-5 shrink-0 flex items-center rounded-full p-0.5 cursor-pointer transition-colors ${isGroupOn ? 'bg-[#5c5c5c]' : 'bg-[#e0e0e0]'}`}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    const newState = !isGroupOn;
                                    setConfig({
                                        ...config,
                                        enabledFeatures: {
                                            ...enabled,
                                            [tab.f1]: newState,
                                            [tab.f2]: newState
                                        }
                                    });
                                }}
                            >
                                <div className={`bg-white w-4 h-4 rounded-full shadow-sm transform transition-transform ${isGroupOn ? 'translate-x-4' : 'translate-x-0'}`}></div>
                            </div>
                        </div>
                    );
                })}
            </div>
        );
    };

    if (!config.rubricType) return <div>Loading config...</div>;

    return (
        <div className="border rounded-lg shadow-sm bg-white mt-4 flex flex-col overflow-hidden">
            {/* Rubric Type Selector */}
            <div className="p-4 bg-brand-100 border-b flex justify-between items-center z-10">
                <div>
                    <h3 className="font-bold text-brand-900">Grading Rubric Type</h3>
                    <p className="text-xs text-brand-600">Choose the evaluation model for this question.</p>
                </div>
                <select
                    value={config.rubricType || 'advanced'}
                    onChange={(e) => setConfig({ ...config, rubricType: e.target.value })}
                    className="border border-brand-300 p-2 rounded bg-white text-sm font-semibold shadow-sm focus:ring-2 focus:ring-brand-500 outline-none"
                >
                    <option value="advanced">Feature-based Grading</option>
                    <option value="ai_assisted">AI-Assisted Grading</option>
                </select>
            </div>

            {config.rubricType === 'advanced' && (
                <div className="flex flex-col md:flex-row">
                    {renderSidebar()}
                    <div className="w-full md:w-3/4 p-6 bg-white space-y-6">

                        {activeTab === 'keywords_concepts' && (
                            <>
                                {/* 2. Keywords */}
                                <div>
                                    <div className="flex justify-between items-center mb-4 pb-2 border-b">
                                        <h3 className="text-lg font-semibold">Keyword Management</h3>
                                        <label className="flex items-center gap-2 cursor-pointer bg-brand-100 px-3 py-1.5 rounded-full hover:bg-brand-200 transition">
                                            <input
                                                type="checkbox"
                                                checked={config.enabledFeatures?.keywords !== false}
                                                onChange={() => toggleFeature('keywords')}
                                                className="w-4 h-4 cursor-pointer"
                                            />
                                            <span className="font-bold text-sm text-brand-900">Enable Keywords</span>
                                        </label>
                                    </div>
                                    <div className={`transition-opacity duration-300 ${config.enabledFeatures?.keywords === false ? 'opacity-40 pointer-events-none' : 'opacity-100'}`}>
                                        <p className="text-sm text-brand-500 mb-4">Domain-specific terminology.</p>
                                        {(config.keywords || []).map(k => (
                                            <div key={k.id} className="flex items-center gap-2 mb-2">
                                                <input
                                                    type="text"
                                                    value={k.text}
                                                    onChange={(e) => updateKeyword(k.id, 'text', e.target.value)}
                                                    placeholder="Keyword"
                                                    className="flex-grow border p-1 rounded"
                                                />
                                                <select
                                                    value={k.importance}
                                                    onChange={(e) => updateKeyword(k.id, 'importance', e.target.value)}
                                                    className="border p-1 rounded text-sm"
                                                >
                                                    <option value="high">High</option>
                                                    <option value="medium">Medium</option>
                                                    <option value="low">Low</option>
                                                </select>
                                                <button onClick={() => setConfig({ ...config, keywords: config.keywords.filter(x => x.id !== k.id) })} className="text-brand-400 font-bold">×</button>
                                            </div>
                                        ))}
                                        <button onClick={addKeyword} className="text-brand-600 text-sm hover:underline font-semibold mt-2">+ Add Keyword</button>
                                    </div>
                                </div>

                                {/* 1. Concepts & Rubric */}
                                <div>
                                    <div className="flex justify-between items-center mb-4 pb-2 border-b">
                                        <h3 className="text-lg font-semibold">Concept & Rubric Editor</h3>
                                        <label className="flex items-center gap-2 cursor-pointer bg-brand-100 px-3 py-1.5 rounded-full hover:bg-brand-200 transition">
                                            <input
                                                type="checkbox"
                                                checked={config.enabledFeatures?.concepts !== false}
                                                onChange={() => toggleFeature('concepts')}
                                                className="w-4 h-4 cursor-pointer"
                                            />
                                            <span className="font-bold text-sm text-brand-900">Enable Concepts</span>
                                        </label>
                                    </div>
                                    <div className={`transition-opacity duration-300 ${config.enabledFeatures?.concepts === false ? 'opacity-40 pointer-events-none' : 'opacity-100'}`}>
                                        <p className="text-sm text-brand-500 mb-4">Define key ideas that must act as the answer's core.</p>
                                        {(config.concepts || []).map(c => (
                                            <div key={c.id} className="flex items-center gap-2 mb-2 p-2 bg-brand-50 rounded">
                                                <input
                                                    type="text"
                                                    value={c.text}
                                                    onChange={(e) => updateConcept(c.id, 'text', e.target.value)}
                                                    placeholder="Concept description"
                                                    className="flex-grow border p-1 rounded bg-white"
                                                />
                                                <div className="flex items-center gap-1">
                                                    <label className="text-xs">Weight:</label>
                                                    <input
                                                        type="number"
                                                        value={c.weight}
                                                        onChange={(e) => updateConcept(c.id, 'weight', parseInt(e.target.value))}
                                                        className="w-16 border p-1 rounded bg-white"
                                                    />
                                                </div>
                                                <label className="flex items-center gap-1 text-xs cursor-pointer">
                                                    <input
                                                        type="checkbox"
                                                        checked={c.mandatory}
                                                        onChange={(e) => updateConcept(c.id, 'mandatory', e.target.checked)}
                                                    />
                                                    Mandatory
                                                </label>
                                                <button onClick={() => removeConcept(c.id)} className="text-brand-400 hover:text-brand-900 font-bold">×</button>
                                            </div>
                                        ))}
                                        <button onClick={addConcept} className="text-brand-600 text-sm hover:underline font-semibold mt-2">+ Add Concept</button>
                                    </div>
                                </div>
                            </>
                        )}

                        {activeTab === 'strictness_credit' && (
                            <>
                                {/* 3. Strictness */}
                                <div>
                                    <div className="flex justify-between items-center mb-4 pb-2 border-b">
                                        <h3 className="text-lg font-semibold">Semantic Strictness</h3>
                                        <label className="flex items-center gap-2 cursor-pointer bg-brand-100 px-3 py-1.5 rounded-full hover:bg-brand-200 transition">
                                            <input
                                                type="checkbox"
                                                checked={config.enabledFeatures?.strictness !== false}
                                                onChange={() => toggleFeature('strictness')}
                                                className="w-4 h-4 cursor-pointer"
                                            />
                                            <span className="font-bold text-sm text-brand-900">Enable Strictness</span>
                                        </label>
                                    </div>
                                    <div className={`transition-opacity duration-300 ${config.enabledFeatures?.strictness === false ? 'opacity-40 pointer-events-none' : 'opacity-100'}`}>
                                        <div className="flex items-center gap-4 mb-2">
                                            <span className="text-sm">Lenient</span>
                                            <input
                                                type="range"
                                                min="0" max="100"
                                                value={config.strictness}
                                                onChange={(e) => setConfig({ ...config, strictness: parseInt(e.target.value) })}
                                                className="flex-grow"
                                            />
                                            <span className="text-sm">Strict ({config.strictness}%)</span>
                                        </div>
                                        <p className="text-xs text-brand-500">Controls how close the answer must match the model answer vector.</p>

                                        <div className="mt-6">
                                            <h4 className="text-md font-semibold mb-2">Difficulty Level</h4>
                                            <select
                                                value={config.difficulty}
                                                onChange={(e) => setConfig({ ...config, difficulty: e.target.value })}
                                                className="border p-2 rounded w-full"
                                            >
                                                <option value="easy">Easy (Bonus points applied)</option>
                                                <option value="medium">Medium (Standard)</option>
                                                <option value="hard">Hard (Penalties stricter)</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>

                                {/* 4. Partial Credit */}
                                <div>
                                    <div className="flex justify-between items-center mb-4 pb-2 border-b">
                                        <h3 className="text-lg font-semibold">Partial Credit Settings</h3>
                                        <label className="flex items-center gap-2 cursor-pointer bg-brand-100 px-3 py-1.5 rounded-full hover:bg-brand-200 transition">
                                            <input
                                                type="checkbox"
                                                checked={config.enabledFeatures?.partial !== false}
                                                onChange={() => toggleFeature('partial')}
                                                className="w-4 h-4 cursor-pointer"
                                            />
                                            <span className="font-bold text-sm text-brand-900">Enable Partial</span>
                                        </label>
                                    </div>
                                    <div className={`transition-opacity duration-300 ${config.enabledFeatures?.partial === false ? 'opacity-40 pointer-events-none' : 'opacity-100'}`}>
                                        <div className="space-y-2">
                                            {['linear', 'threshold', 'step'].map(s => (
                                                <label key={s} className="flex items-center gap-2">
                                                    <input
                                                        type="radio"
                                                        name="strategy"
                                                        checked={config.partialCredit?.strategy === s}
                                                        onChange={() => setConfig({ ...config, partialCredit: { ...config.partialCredit, strategy: s } })}
                                                    />
                                                    <span className="capitalize">{s} Scoring</span>
                                                </label>
                                            ))}
                                        </div>
                                        <div className="mt-4">
                                            <label className="block text-sm">Minimum Correctness % for any marks:</label>
                                            <input
                                                type="number"
                                                value={config.partialCredit?.minCorrectness}
                                                onChange={(e) => setConfig({ ...config, partialCredit: { ...config.partialCredit, minCorrectness: parseInt(e.target.value) } })}
                                                className="border p-1 rounded w-20"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </>
                        )}

                        {activeTab === 'length_structure' && (
                            <>
                                {/* 5. Length */}
                                <div>
                                    <div className="flex justify-between items-center mb-4 pb-2 border-b">
                                        <h3 className="text-lg font-semibold">Answer Length Constraints</h3>
                                        <label className="flex items-center gap-2 cursor-pointer bg-brand-100 px-3 py-1.5 rounded-full hover:bg-brand-200 transition">
                                            <input
                                                type="checkbox"
                                                checked={config.enabledFeatures?.length !== false}
                                                onChange={() => toggleFeature('length')}
                                                className="w-4 h-4 cursor-pointer"
                                            />
                                            <span className="font-bold text-sm text-brand-900">Enable Length</span>
                                        </label>
                                    </div>
                                    <div className={`transition-opacity duration-300 ${config.enabledFeatures?.length === false ? 'opacity-40 pointer-events-none' : 'opacity-100'}`}>
                                        <div className="grid grid-cols-3 gap-4">
                                            <div>
                                                <label className="block text-sm">Min Words</label>
                                                <input
                                                    type="number"
                                                    value={config.lengthConstraints?.minWords}
                                                    onChange={(e) => setConfig({ ...config, lengthConstraints: { ...config.lengthConstraints, minWords: parseInt(e.target.value) } })}
                                                    className="border p-1 rounded w-full"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm">Expected</label>
                                                <input
                                                    type="number"
                                                    value={config.lengthConstraints?.expectedWords}
                                                    onChange={(e) => setConfig({ ...config, lengthConstraints: { ...config.lengthConstraints, expectedWords: parseInt(e.target.value) } })}
                                                    className="border p-1 rounded w-full"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm">Max Words</label>
                                                <input
                                                    type="number"
                                                    value={config.lengthConstraints?.maxWords}
                                                    onChange={(e) => setConfig({ ...config, lengthConstraints: { ...config.lengthConstraints, maxWords: parseInt(e.target.value) } })}
                                                    className="border p-1 rounded w-full"
                                                />
                                            </div>
                                        </div>
                                        <label className="flex items-center gap-2 mt-4">
                                            <input
                                                type="checkbox"
                                                checked={config.lengthConstraints?.penaltyVerbosity}
                                                onChange={(e) => setConfig({ ...config, lengthConstraints: { ...config.lengthConstraints, penaltyVerbosity: e.target.checked } })}
                                            />
                                            Penalize Verbosity (Filler words)
                                        </label>
                                    </div>
                                </div>

                                {/* 6. Structure */}
                                <div>
                                    <div className="flex justify-between items-center mb-4 pb-2 border-b">
                                        <h3 className="text-lg font-semibold">Structural Requirements</h3>
                                        <label className="flex items-center gap-2 cursor-pointer bg-brand-100 px-3 py-1.5 rounded-full hover:bg-brand-200 transition">
                                            <input
                                                type="checkbox"
                                                checked={config.enabledFeatures?.structure !== false}
                                                onChange={() => toggleFeature('structure')}
                                                className="w-4 h-4 cursor-pointer"
                                            />
                                            <span className="font-bold text-sm text-brand-900">Enable Structure</span>
                                        </label>
                                    </div>
                                    <div className={`transition-opacity duration-300 space-y-2 ${config.enabledFeatures?.structure === false ? 'opacity-40 pointer-events-none' : 'opacity-100'}`}>
                                        {['definition', 'example', 'conclusion'].map(field => (
                                            <label key={field} className="flex items-center gap-2 cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={config.structure?.[field]}
                                                    onChange={(e) => setConfig({ ...config, structure: { ...config.structure, [field]: e.target.checked } })}
                                                />
                                                <span className="capitalize">{field} Required</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            </>
                        )}

                        {activeTab === 'language_technical' && (
                            <>
                                {/* 7. Language */}
                                <div>
                                    <div className="flex justify-between items-center mb-4 pb-2 border-b">
                                        <h3 className="text-lg font-semibold">Language Quality</h3>
                                        <label className="flex items-center gap-2 cursor-pointer bg-brand-100 px-3 py-1.5 rounded-full hover:bg-brand-200 transition">
                                            <input
                                                type="checkbox"
                                                checked={config.enabledFeatures?.language !== false}
                                                onChange={() => toggleFeature('language')}
                                                className="w-4 h-4 cursor-pointer"
                                            />
                                            <span className="font-bold text-sm text-brand-900">Enable Language</span>
                                        </label>
                                    </div>
                                    <div className={`transition-opacity duration-300 ${config.enabledFeatures?.language === false ? 'opacity-40 pointer-events-none' : 'opacity-100'}`}>
                                        <div className="mb-4">
                                            <label className="block text-sm">Grammar Importance ({config.language?.importance}%)</label>
                                            <input
                                                type="range"
                                                min="0" max="100"
                                                value={config.language?.importance}
                                                onChange={(e) => setConfig({ ...config, language: { ...config.language, importance: parseInt(e.target.value) } })}
                                                className="w-full"
                                            />
                                        </div>
                                        <label className="flex items-center gap-2 mb-6">
                                            <input
                                                type="checkbox"
                                                checked={config.language?.ignoreGrammar}
                                                onChange={(e) => setConfig({ ...config, language: { ...config.language, ignoreGrammar: e.target.checked } })}
                                            />
                                            Ignore Minor Errors
                                        </label>
                                    </div>
                                </div>

                                {/* 8. Technical */}
                                <div>
                                    <div className="flex justify-between items-center mb-4 pb-2 border-b">
                                        <h3 className="text-lg font-semibold">Technical Evaluation</h3>
                                        <label className="flex items-center gap-2 cursor-pointer bg-brand-100 px-3 py-1.5 rounded-full hover:bg-brand-200 transition">
                                            <input
                                                type="checkbox"
                                                checked={config.enabledFeatures?.technical !== false}
                                                onChange={() => toggleFeature('technical')}
                                                className="w-4 h-4 cursor-pointer"
                                            />
                                            <span className="font-bold text-sm text-brand-900">Enable Technical</span>
                                        </label>
                                    </div>
                                    <div className={`transition-opacity duration-300 space-y-8 ${config.enabledFeatures?.technical === false ? 'opacity-40 pointer-events-none' : 'opacity-100'}`}>
                                        <div>
                                            <h4 className="font-semibold mb-2">Core Logic / Formula</h4>
                                            <p className="text-sm text-brand-500 mb-2">What is the central algorithm, formula, or law that must be stated?</p>
                                            <input
                                                type="text"
                                                value={config.stemLogic}
                                                onChange={(e) => setConfig({ ...config, stemLogic: e.target.value })}
                                                placeholder="e.g., E = mc^2 or Binary Search O(log n)"
                                                className="w-full border p-2 rounded"
                                            />
                                        </div>
                                        <div>
                                            <h4 className="font-semibold mb-2">Technical Terminology</h4>
                                            {(config.stemTerminology || []).map((t, idx) => (
                                                <div key={idx} className="flex items-center gap-2 mb-2">
                                                    <input
                                                        type="text"
                                                        value={t}
                                                        onChange={(e) => {
                                                            const newTerms = [...config.stemTerminology];
                                                            newTerms[idx] = e.target.value;
                                                            setConfig({ ...config, stemTerminology: newTerms });
                                                        }}
                                                        className="flex-grow border p-2 rounded bg-brand-50"
                                                    />
                                                    <button
                                                        onClick={() => setConfig({ ...config, stemTerminology: config.stemTerminology.filter((_, i) => i !== idx) })}
                                                        className="text-brand-400 font-bold p-2"
                                                    >×</button>
                                                </div>
                                            ))}
                                            <button
                                                onClick={() => setConfig({ ...config, stemTerminology: [...(config.stemTerminology || []), ''] })}
                                                className="text-brand-600 text-sm hover:underline font-semibold mt-2"
                                            >
                                                + Add Technical Term
                                            </button>
                                        </div>
                                        <div className="flex flex-col gap-4">
                                            <label className="flex items-center gap-3 p-3 border rounded">
                                                <input
                                                    type="checkbox"
                                                    checked={config.stemEdgeCase}
                                                    onChange={(e) => setConfig({ ...config, stemEdgeCase: e.target.checked })}
                                                    className="w-4 h-4"
                                                />
                                                <div>
                                                    <div className="font-semibold">Check for Edge Cases</div>
                                                    <div className="text-xs text-brand-500">Requires the student to mention boundary conditions / exceptions.</div>
                                                </div>
                                            </label>
                                            <label className="flex items-center gap-3 p-3 border rounded">
                                                <input
                                                    type="checkbox"
                                                    checked={config.stemBrevity}
                                                    onChange={(e) => setConfig({ ...config, stemBrevity: e.target.checked })}
                                                    className="w-4 h-4"
                                                />
                                                <div>
                                                    <div className="font-semibold">Enforce Brevity</div>
                                                    <div className="text-xs text-brand-500">Heavily penalize overly long, rambling answers that miss the point.</div>
                                                </div>
                                            </label>
                                        </div>
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            )}

            {config.rubricType === 'ai_assisted' && (
                <div className="p-6">
                    <h3 className="text-lg font-semibold mb-2">AI-Assisted Grading Instructions</h3>
                    <p className="text-sm text-brand-500 mb-4">
                        Provide a detailed prompt for the Gemini LLM. Gemini will act as a human grader reading this instruction to evaluate the student's answer.
                    </p>
                    <textarea
                        value={config.aiPrompt}
                        onChange={(e) => setConfig({ ...config, aiPrompt: e.target.value })}
                        placeholder="e.g. You are grading a high school biology question. Award 2 marks if they mention 'mitochondria'. Award 3 marks if they explain its function clearly. Deduct 1 mark for poor grammar."
                        className="w-full border p-4 rounded min-h-[200px] leading-relaxed resize-y focus:ring-2 focus:ring-brand-purple-500 outline-none"
                    ></textarea>
                </div>
            )}

        </div>
    );
};

export default GradingConfigPanel;
