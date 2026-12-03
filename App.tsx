
import React, { useState } from 'react';
import { ViewMode, ProductType, ImageSize, AspectRatio } from './types';
import { editWithGemini, generateHighQualityImage } from './services/geminiService';

// Icons as components
const IconLayers = () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>;
const IconMagic = () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>;
const IconImage = () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>;
const IconMenu = () => <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" /></svg>;

const App: React.FC = () => {
  const [viewMode, setViewMode] = useState<ViewMode>(ViewMode.MOCKUP);
  const [logo, setLogo] = useState<string | null>(null);
  const [currentResult, setCurrentResult] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [editPrompt, setEditPrompt] = useState('');
  const [genPrompt, setGenPrompt] = useState('');
  const [genSize, setGenSize] = useState<ImageSize>('1K');
  const [genAspect, setGenAspect] = useState<AspectRatio>('1:1');

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogo(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const createMockup = async (product: ProductType) => {
    if (!logo) return;
    setIsLoading(true);
    try {
      const prompt = `Create a realistic, high-quality professional product mockup of a ${product}. The uploaded image is a logo. Place this logo naturally and centrally on the ${product}. Ensure studio lighting and clean background.`;
      const result = await editWithGemini(logo, prompt);
      if (result) setCurrentResult(result);
    } catch (error) {
      console.error("Mockup failed:", error);
      alert("Failed to generate mockup. Please check your API key.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = async () => {
    const imageToEdit = currentResult || logo;
    if (!imageToEdit || !editPrompt) return;
    setIsLoading(true);
    try {
      const result = await editWithGemini(imageToEdit, editPrompt);
      if (result) setCurrentResult(result);
      setEditPrompt('');
    } catch (error) {
      console.error("Edit failed:", error);
      alert("Failed to edit image.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerate = async () => {
    if (!genPrompt) return;
    setIsLoading(true);
    try {
      const result = await generateHighQualityImage({
        prompt: genPrompt,
        size: genSize,
        aspectRatio: genAspect
      });
      if (result) setCurrentResult(result);
    } catch (error) {
      console.error("Generation failed:", error);
      alert("Failed to generate image. Ensure you've selected a valid API key for Gemini 3 Pro.");
    } finally {
      setIsLoading(false);
    }
  };

  const SidebarContent = () => (
    <div className="p-4 w-80 min-h-full bg-base-200 text-base-content flex flex-col">
      <div className="flex items-center space-x-3 mb-10 mt-4 px-2">
        <div className="bg-primary p-2 rounded-lg text-primary-content">
          <IconMagic />
        </div>
        <h1 className="text-2xl font-bold tracking-tight">LogoStudio</h1>
      </div>

      <ul className="menu bg-base-100 rounded-box p-2 mb-8 shadow-sm">
        <li className="menu-title">Tools</li>
        <li>
          <button
            onClick={() => setViewMode(ViewMode.MOCKUP)}
            className={viewMode === ViewMode.MOCKUP ? 'active' : ''}
          >
            <IconLayers /> Mockups
          </button>
        </li>
        <li>
          <button
            onClick={() => setViewMode(ViewMode.EDIT)}
            className={viewMode === ViewMode.EDIT ? 'active' : ''}
          >
            <IconMagic /> AI Editor
          </button>
        </li>
        <li>
          <button
            onClick={() => setViewMode(ViewMode.GENERATE)}
            className={viewMode === ViewMode.GENERATE ? 'active' : ''}
          >
            <IconImage /> Gen Studio
          </button>
        </li>
      </ul>

      <div className="mt-auto p-4 bg-base-100 rounded-box shadow-sm border border-base-300">
        <span className="text-xs font-bold opacity-50 block mb-4 uppercase">Upload Logo</span>
        <div className="form-control w-full">
          <label className="flex flex-col items-center justify-center border-2 border-dashed border-base-300 rounded-xl hover:border-primary transition-all cursor-pointer p-4 group">
            <input type="file" className="hidden" onChange={handleLogoUpload} accept="image/*" />
            {logo ? (
              <img src={logo} alt="Logo Preview" className="h-20 w-20 object-contain" />
            ) : (
              <>
                <div className="bg-base-200 rounded-full p-4 mb-2 group-hover:bg-primary/10">
                  <IconImage />
                </div>
                <span className="text-sm font-medium">Select Logo</span>
              </>
            )}
          </label>
        </div>
      </div>
    </div>
  );

  return (
    <div className="drawer lg:drawer-open min-h-screen bg-base-300">
      <input id="main-drawer" type="checkbox" className="drawer-toggle" />
      
      <div className="drawer-content flex flex-col h-screen overflow-hidden">
        {/* Navbar for Mobile */}
        <div className="navbar bg-base-100 lg:hidden border-b border-base-300 shadow-sm px-4">
          <div className="flex-none">
            <label htmlFor="main-drawer" className="btn btn-ghost drawer-button">
              <IconMenu />
            </label>
          </div>
          <div className="flex-1 px-2 mx-2 font-bold text-xl">LogoStudio</div>
        </div>

        <main className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="badge badge-primary badge-outline">Studio</span>
                <h2 className="text-3xl font-black">
                  {viewMode === ViewMode.MOCKUP && 'Mockups'}
                  {viewMode === ViewMode.EDIT && 'AI Editor'}
                  {viewMode === ViewMode.GENERATE && 'Generator'}
                </h2>
              </div>
              <p className="text-base-content/60">
                {viewMode === ViewMode.MOCKUP && 'Visualize your brand on premium products.'}
                {viewMode === ViewMode.EDIT && 'Modify images with AI-driven natural language.'}
                {viewMode === ViewMode.GENERATE && 'Create high-fidelity visuals from scratch.'}
              </p>
            </div>
            
            {isLoading && (
              <div className="alert alert-info shadow-lg py-2 max-w-xs">
                <span className="loading loading-spinner loading-sm"></span>
                <span className="text-xs font-bold">Processing...</span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
            {/* Main Workspace */}
            <div className="xl:col-span-8 space-y-4">
              <div className="card bg-base-100 shadow-xl border border-base-300 overflow-hidden relative min-h-[400px] md:min-h-[500px]">
                {isLoading && (
                  <div className="absolute inset-0 bg-base-100/50 backdrop-blur-sm z-10 flex flex-col items-center justify-center">
                    <span className="loading loading-ring loading-lg text-primary mb-4"></span>
                    <p className="animate-pulse font-bold text-primary uppercase tracking-widest text-sm">Rendering Assets</p>
                  </div>
                )}
                
                <div className="p-8 flex items-center justify-center h-full">
                  {currentResult ? (
                    <img src={currentResult} alt="Result" className="max-w-full max-h-[60vh] object-contain rounded-lg shadow-2xl" />
                  ) : (
                    <div className="text-center opacity-30 flex flex-col items-center">
                      <div className="mb-4">
                        <IconImage />
                      </div>
                      <p className="font-bold text-lg">Canvas is Ready</p>
                      <p className="text-sm">Select a tool to begin creating</p>
                    </div>
                  )}
                </div>

                {currentResult && !isLoading && (
                  <div className="absolute bottom-4 right-4 animate-in slide-in-from-bottom duration-300">
                    <button 
                      onClick={() => {
                        const link = document.createElement('a');
                        link.href = currentResult;
                        link.download = 'logostudio-export.png';
                        link.click();
                      }}
                      className="btn btn-primary btn-sm md:btn-md shadow-xl"
                    >
                      Export HD
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Sidebar Controls */}
            <div className="xl:col-span-4 space-y-6">
              {viewMode === ViewMode.MOCKUP && (
                <div className="card bg-base-100 shadow-xl border border-base-300">
                  <div className="card-body">
                    <h3 className="card-title text-sm uppercase opacity-50 tracking-widest">Select Template</h3>
                    {!logo && <div className="alert alert-warning py-2 text-xs">Upload your logo to enable mockups</div>}
                    <div className="grid grid-cols-1 gap-2 mt-4">
                      {(['Mug', 'T-Shirt', 'Tote Bag', 'Cap', 'Notebook'] as ProductType[]).map((p) => (
                        <button
                          key={p}
                          disabled={!logo || isLoading}
                          onClick={() => createMockup(p)}
                          className="btn btn-outline hover:btn-primary justify-between normal-case text-left group"
                        >
                          <span>{p}</span>
                          <span className="opacity-0 group-hover:opacity-100 transition-opacity">Preview →</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {viewMode === ViewMode.EDIT && (
                <div className="card bg-base-100 shadow-xl border border-base-300">
                  <div className="card-body">
                    <h3 className="card-title text-sm uppercase opacity-50 tracking-widest">AI Instructions</h3>
                    <div className="form-control">
                      <textarea
                        value={editPrompt}
                        onChange={(e) => setEditPrompt(e.target.value)}
                        placeholder="e.g. 'Add a cyberpunk glow', 'Make it look like a 3D clay render'..."
                        className="textarea textarea-bordered h-32 mt-2"
                      />
                    </div>
                    <div className="card-actions mt-4">
                      <button
                        disabled={isLoading || (!currentResult && !logo) || !editPrompt}
                        onClick={handleEdit}
                        className="btn btn-primary w-full shadow-lg shadow-primary/20"
                      >
                        Transform Image
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {viewMode === ViewMode.GENERATE && (
                <div className="card bg-base-100 shadow-xl border border-base-300">
                  <div className="card-body gap-6">
                    <h3 className="card-title text-sm uppercase opacity-50 tracking-widest">Gen Configuration</h3>
                    
                    <div className="form-control">
                      <label className="label"><span className="label-text">Visual Prompt</span></label>
                      <textarea
                        value={genPrompt}
                        onChange={(e) => setGenPrompt(e.target.value)}
                        placeholder="Describe the scene in detail..."
                        className="textarea textarea-bordered h-24"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="form-control">
                        <label className="label"><span className="label-text">Output Quality</span></label>
                        <select 
                          value={genSize}
                          onChange={(e) => setGenSize(e.target.value as ImageSize)}
                          className="select select-bordered select-sm"
                        >
                          {['1K', '2K', '4K'].map(s => <option key={s} value={s}>{s} Resolution</option>)}
                        </select>
                      </div>
                      <div className="form-control">
                        <label className="label"><span className="label-text">Format</span></label>
                        <select 
                          value={genAspect}
                          onChange={(e) => setGenAspect(e.target.value as AspectRatio)}
                          className="select select-bordered select-sm"
                        >
                          {['1:1', '3:4', '4:3', '9:16', '16:9'].map(r => <option key={r} value={r}>{r}</option>)}
                        </select>
                      </div>
                    </div>

                    <div className="card-actions">
                      <button
                        disabled={isLoading || !genPrompt}
                        onClick={handleGenerate}
                        className="btn btn-primary w-full shadow-lg shadow-primary/20"
                      >
                        Generate Pro
                      </button>
                    </div>

                    <div className="p-4 bg-primary/10 rounded-lg text-[10px] leading-relaxed font-medium">
                      Gemini 3 Pro features high-fidelity outputs. 
                      <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" className="link link-primary ml-1">Setup Billing</a>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>

      <div className="drawer-side z-50">
        <label htmlFor="main-drawer" aria-label="close sidebar" className="drawer-overlay"></label>
        <SidebarContent />
      </div>
    </div>
  );
};

export default App;
