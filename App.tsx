


import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useLocalStorage } from './hooks/useLocalStorage';
import { Page, RiskLevel, Bite, AnalysisResult, SymptomLog, User } from './types';
import { ICONS, PAGE_TITLES } from './constants';
import { analyzeBite } from './services/geminiService';
import Chatbot from './components/Chatbot';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

// Sub-components defined in the same file to keep file count low

// Header Component
const Header: React.FC<{ page: Page; setPage: (page: Page) => void; goBack?: () => void }> = ({ page, setPage, goBack }) => {
  const handleBack = goBack || (() => setPage(Page.Home));
  const showBackButton = page !== Page.Home;

  return (
    <header className="bg-white shadow-md sticky top-0 z-40 w-full">
      <div className="container mx-auto px-4 py-3 flex justify-between items-center">
        <div className="flex items-center space-x-2">
          {showBackButton ? (
            <button onClick={handleBack} className="p-2 text-medical-blue rounded-full hover:bg-gray-100">
              {ICONS.back}
            </button>
          ) : (
            <div className="p-2 text-medical-blue">{ICONS.logo}</div>
          )}
          <h1 className="text-xl font-bold text-gray-800">{PAGE_TITLES[page]}</h1>
        </div>
        <div className="flex items-center space-x-2">
           <button onClick={() => setPage(Page.Emergency)} className="p-2 text-white bg-safety-red rounded-full hover:bg-red-700 flex items-center space-x-2">
             {ICONS.emergency}
           </button>
        </div>
      </div>
    </header>
  );
};

// BottomNav Component
const BottomNav: React.FC<{ activePage: Page; setPage: (page: Page) => void }> = ({ activePage, setPage }) => {
  const navItems = [
    { page: Page.Home, icon: ICONS.home, label: 'Home' },
    { page: Page.Scan, icon: ICONS.scan, label: 'Scan' },
    { page: Page.MyBites, icon: ICONS.myBites, label: 'My Bites' },
    { page: Page.More, icon: ICONS.more, label: 'More'},
    { page: Page.Emergency, icon: ICONS.emergency, label: 'Emergency' },
  ];

  return (
    <footer className="bg-white border-t border-gray-200 sticky bottom-0 z-40 w-full">
      <nav className="container mx-auto px-4 py-2 flex justify-around">
        {navItems.map(({ page, icon, label }) => (
          <button
            key={page}
            onClick={() => setPage(page)}
            className={`flex flex-col items-center justify-center w-16 text-xs space-y-1 rounded-lg p-1 transition-colors duration-200 ${
              activePage === page ? 'text-medical-blue' : 'text-gray-500 hover:text-medical-blue hover:bg-blue-50'
            }`}
          >
            {icon}
            <span>{label}</span>
          </button>
        ))}
      </nav>
    </footer>
  );
};

// MedicalDisclaimer Component
const MedicalDisclaimer: React.FC<{ onAccept: () => void }> = ({ onAccept }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl p-6 m-4 max-w-lg w-full">
        <div className="flex items-center space-x-3 mb-4">
          <div className="text-safety-red">{ICONS.warning}</div>
          <h2 className="text-2xl font-bold text-gray-800">Medical Disclaimer</h2>
        </div>
        <p className="text-gray-600 mb-4">
          Bite Sense AI provides information for educational purposes only and is not a substitute for professional medical advice, diagnosis, or treatment. The AI analysis is not a medical diagnosis.
        </p>
        <p className="text-gray-600 mb-6">
          Always seek the advice of your physician or other qualified health provider with any questions you may have regarding a medical condition. In case of a medical emergency, call your local emergency number immediately.
        </p>
        <button
          onClick={onAccept}
          className="w-full bg-medical-blue text-white font-bold py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors"
        >
          I Understand and Accept
        </button>
      </div>
    </div>
  );
};


// Page Components Start
// HomePage
const HomePage: React.FC<{ setPage: (page: Page) => void }> = ({ setPage }) => {
  return (
    <div className="p-6 space-y-8">
      <div className="text-center bg-blue-50 p-6 rounded-lg">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Welcome to Bite Sense AI</h2>
        <p className="text-gray-600">Your AI-powered guide for bite identification and first-aid.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div
          className="bg-white p-6 rounded-lg shadow-md cursor-pointer hover:shadow-lg transition-shadow"
          onClick={() => setPage(Page.Scan)}
        >
          <div className="flex items-center space-x-4">
            <div className="text-medical-blue">{ICONS.scan}</div>
            <div>
              <h3 className="text-lg font-bold text-gray-800">Analyze a Bite</h3>
              <p className="text-gray-500">Upload or take a photo to identify a bite.</p>
            </div>
          </div>
        </div>
        <div
          className="bg-white p-6 rounded-lg shadow-md cursor-pointer hover:shadow-lg transition-shadow"
          onClick={() => setPage(Page.MyBites)}
        >
          <div className="flex items-center space-x-4">
            <div className="text-medical-blue">{ICONS.myBites}</div>
            <div>
              <h3 className="text-lg font-bold text-gray-800">My Bites</h3>
              <p className="text-gray-500">View your bite history and track symptoms.</p>
            </div>
          </div>
        </div>
      </div>
      <div className="bg-yellow-50 border-l-4 border-warning-amber p-4 rounded-md">
        <div className="flex">
          <div className="flex-shrink-0 text-warning-amber mt-1">
            {ICONS.warning}
          </div>
          <div className="ml-3">
            <p className="text-sm text-yellow-700">
              This app is for informational purposes. For severe reactions like difficulty breathing, seek immediate medical attention.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

// ScanPage
const ScanPage: React.FC<{
  setPage: (page: Page) => void;
  setAnalysisData: (data: { photo: string; location: string; symptoms: string }) => void;
}> = ({ setPage, setAnalysisData }) => {
  const [photo, setPhoto] = useState<string | null>(null);
  const [location, setLocation] = useState('');
  const [symptoms, setSymptoms] = useState('');
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setPhoto(event.target?.result as string);
      };
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const handleAnalyze = () => {
    if (photo && location && symptoms) {
      setAnalysisData({ photo, location, symptoms });
      setPage(Page.Analysis);
    } else {
      alert('Please provide a photo, bite location, and symptoms.');
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-800">Analyze a New Bite</h2>
        <p className="text-gray-500 mt-1">Provide details for AI analysis.</p>
      </div>

      <div>
        <label className="font-semibold text-gray-700 block mb-2">1. Bite Photo</label>
        <div className="w-full h-48 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center bg-gray-50 relative">
          {photo ? (
            <img src={photo} alt="Bite preview" className="max-h-full max-w-full object-contain rounded-md" />
          ) : (
            <div className="text-center text-gray-500 flex flex-col items-center">
              {ICONS.photo}
              <p className="mt-2">Add a photo of the bite</p>
            </div>
          )}
        </div>
        <input
          type="file"
          accept="image/*"
          capture="environment"
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden"
        />
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button
            onClick={() => fileInputRef.current?.click()}
            className="w-full bg-white border border-medical-blue text-medical-blue font-semibold py-3 px-4 rounded-lg hover:bg-blue-50 transition-colors flex items-center justify-center space-x-2"
          >
            {ICONS.camera}
            <span>Capture Photo</span>
          </button>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="w-full bg-gray-200 text-gray-800 font-semibold py-3 px-4 rounded-lg hover:bg-gray-300 transition-colors flex items-center justify-center space-x-2"
          >
            {ICONS.upload}
            <span>Upload Photo</span>
          </button>
        </div>
      </div>

      <div>
        <label htmlFor="location" className="font-semibold text-gray-700 block mb-2">2. Bite Location</label>
        <input
          id="location"
          type="text"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="e.g., left forearm, right ankle"
          className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-medical-blue focus:border-transparent"
        />
      </div>

      <div>
        <label htmlFor="symptoms" className="font-semibold text-gray-700 block mb-2">3. Symptoms</label>
        <textarea
          id="symptoms"
          value={symptoms}
          onChange={(e) => setSymptoms(e.target.value)}
          placeholder="e.g., itching, swelling, redness, pain"
          className="w-full p-3 border border-gray-300 rounded-lg h-24 focus:ring-2 focus:ring-medical-blue focus:border-transparent"
        />
      </div>

      <button
        onClick={handleAnalyze}
        disabled={!photo || !location || !symptoms}
        className="w-full bg-medical-blue text-white font-bold py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
      >
        Analyze Bite
      </button>
    </div>
  );
};


// AnalysisPage
const AnalysisPage: React.FC<{
  setPage: (page: Page) => void;
  analysisData: { photo: string; location: string; symptoms: string } | null;
  addBite: (bite: Bite) => void;
}> = ({ setPage, analysisData, addBite }) => {
  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState<'loading' | 'abc' | 'result' | 'treatment'>('loading');

  const [abc, setAbc] = useState({ airway: false, breathing: false, circulation: false });
  const isAbcComplete = abc.airway && abc.breathing && abc.circulation;

  const getRiskColor = (risk: RiskLevel) => {
    switch (risk) {
      case RiskLevel.High: return 'bg-safety-red';
      case RiskLevel.Moderate: return 'bg-warning-amber';
      case RiskLevel.Mild: return 'bg-success-green';
      default: return 'bg-gray-400';
    }
  };

  useEffect(() => {
    if (analysisData) {
      const performAnalysis = async () => {
        try {
          const res = await analyzeBite(analysisData.photo, analysisData.location, analysisData.symptoms);
          setResult(res);
          setStep('abc');
        } catch (err) {
          setError('Failed to analyze bite. Please try again.');
          console.error(err);
        } finally {
          setLoading(false);
        }
      };
      performAnalysis();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [analysisData]);

  const handleFinish = () => {
    if (analysisData && result) {
      const newBite: Bite = {
        id: new Date().toISOString(),
        date: new Date().toISOString(),
        photo: analysisData.photo,
        location: analysisData.location,
        initialSymptoms: analysisData.symptoms,
        analysisResult: result,
        symptomLogs: [],
      };
      addBite(newBite);
      setPage(Page.Home);
    }
  };

  if (!analysisData) {
    return <div className="p-6 text-center">No analysis data provided. Please start from the Scan page.</div>;
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-6 text-center">
        <div className="w-16 h-16 border-4 border-medical-blue border-t-transparent rounded-full animate-spin"></div>
        <h2 className="text-xl font-semibold text-gray-700 mt-4">AI is analyzing your bite...</h2>
        <p className="text-gray-500 mt-2">Tip: Keep the affected area clean and avoid scratching.</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 text-center text-safety-red">
        <p>{error}</p>
        <button onClick={() => setPage(Page.Scan)} className="mt-4 bg-medical-blue text-white font-bold py-2 px-4 rounded-lg">
          Try Again
        </button>
      </div>
    );
  }

  if (step === 'abc') {
    return (
      <div className="p-6">
        <h2 className="text-2xl font-bold text-center mb-4">Emergency Checklist</h2>
        <div className="bg-red-50 border-l-4 border-safety-red p-4 rounded-md mb-6">
          <p className="text-red-700">If you answer NO to any of these, call emergency services immediately.</p>
        </div>
        <div className="space-y-4">
          {Object.keys(abc).map((key) => (
            <label key={key} className="flex items-center p-4 border rounded-lg cursor-pointer hover:bg-gray-50">
              <input
                type="checkbox"
                checked={abc[key as keyof typeof abc]}
                onChange={() => setAbc(prev => ({ ...prev, [key]: !prev[key as keyof typeof abc] }))}
                className="h-6 w-6 rounded border-gray-300 text-medical-blue focus:ring-medical-blue flex-shrink-0"
              />
              <span className="ml-4 text-lg font-medium text-gray-700 flex-grow">
                {key === 'airway' && 'Is the person\'s airway clear?'}
                {key === 'breathing' && 'Is the person breathing normally?'}
                {key === 'circulation' && 'Does the person have a pulse and normal skin color?'}
              </span>
            </label>
          ))}
        </div>
        <button
          onClick={() => setStep('result')}
          disabled={!isAbcComplete}
          className="mt-8 w-full bg-medical-blue text-white font-bold py-3 rounded-lg disabled:bg-gray-400"
        >
          View Analysis Results
        </button>
      </div>
    );
  }

  if (step === 'result' || step === 'treatment') {
    return (
      <div className="p-6">
        <div className="bg-white p-6 rounded-lg shadow-md mb-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Analysis Result</h2>
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-semibold text-gray-700">{result?.identifiedInsect}</h3>
            <span className={`px-3 py-1 text-white text-sm font-bold rounded-full ${getRiskColor(result?.riskLevel || RiskLevel.Mild)}`}>
              {result?.riskLevel} Risk
            </span>
          </div>
          <p className="text-gray-600 mb-4">{result?.riskExplanation}</p>
          <button onClick={() => setStep(step === 'result' ? 'treatment' : 'result')} className="text-medical-blue font-semibold hover:underline">
            {step === 'result' ? 'Show First-Aid Guide' : 'Hide First-Aid Guide'}
          </button>
        </div>

        {step === 'treatment' && (
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">First-Aid Guidance</h2>
            <div className="prose max-w-none text-gray-700">
              {result?.firstAidSteps.map((step, index) => <p key={index} className="mb-2">{index + 1}. {step}</p>)}
            </div>
            <div className="mt-6 p-4 bg-green-50 rounded-lg border border-green-200">
                <h4 className="font-bold text-success-green">Home Remedies</h4>
                <p className="text-sm text-green-800 mt-1">{result?.homeRemedies}</p>
            </div>
             <div className="mt-4 p-4 bg-red-50 rounded-lg border border-red-200">
                <h4 className="font-bold text-safety-red">When to see a doctor</h4>
                <p className="text-sm text-red-800 mt-1">{result?.emergencyInfo}</p>
            </div>
            <button
              onClick={handleFinish}
              className="mt-8 w-full bg-success-green text-white font-bold py-3 rounded-lg hover:bg-green-700"
            >
              Finish & Go to Home
            </button>
          </div>
        )}
      </div>
    );
  }
  
  return null;
};

// MyBitesPage
const MyBitesPage: React.FC<{
  bites: Bite[];
  setPage: (page: Page) => void;
  setActiveBiteId: (id: string | null) => void;
}> = ({ bites, setPage, setActiveBiteId }) => {
  const handleSelectBite = (id: string) => {
    setActiveBiteId(id);
    setPage(Page.BiteDetail);
  };
  
  return (
    <div className="p-6">
      {bites.length === 0 ? (
        <div className="text-center text-gray-500 py-10">
          <div className="mx-auto w-16 h-16">{ICONS.myBites}</div>
          <h3 className="mt-2 text-lg font-medium">No Bites Logged</h3>
          <p className="mt-1 text-sm">Use the 'Scan' tab to analyze a new bite.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {bites.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(bite => (
            <div
              key={bite.id}
              onClick={() => handleSelectBite(bite.id)}
              className="bg-white p-4 rounded-lg shadow-md flex items-center space-x-4 cursor-pointer hover:bg-gray-50"
            >
              <img src={bite.photo} alt="Bite" className="w-16 h-16 rounded-md object-cover flex-shrink-0"/>
              <div className="flex-grow">
                <h3 className="font-bold text-gray-800">{bite.analysisResult.identifiedInsect}</h3>
                <p className="text-sm text-gray-500">{new Date(bite.date).toLocaleString()}</p>
                <p className="text-sm text-gray-600 capitalize">Location: {bite.location}</p>
              </div>
              <div className="text-right">
                <span className={`px-2 py-1 text-xs text-white rounded-full ${
                  { [RiskLevel.High]: 'bg-safety-red', [RiskLevel.Moderate]: 'bg-warning-amber', [RiskLevel.Mild]: 'bg-success-green' }[bite.analysisResult.riskLevel]
                }`}>{bite.analysisResult.riskLevel}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// BiteDetailPage
const BiteDetailPage: React.FC<{
  bite: Bite | undefined;
  updateBite: (updatedBite: Bite) => void;
}> = ({ bite, updateBite }) => {
  const [showLogForm, setShowLogForm] = useState(false);
  // Fix: Updated initial state to match SymptomLog type with `swelling` and `fever`.
  const [newLog, setNewLog] = useState<Omit<SymptomLog, 'date'>>({ pain: 1, swelling: false, redness: false, fever: false, notes: '' });
  
  if (!bite) {
    return <div className="p-6 text-center">Bite not found.</div>;
  }
  
  const handleAddLog = (e: React.FormEvent) => {
    e.preventDefault();
    const updatedBite: Bite = {
      ...bite,
      symptomLogs: [...bite.symptomLogs, { ...newLog, date: new Date().toISOString() }],
    };
    updateBite(updatedBite);
    setShowLogForm(false);
    // Fix: Updated state reset to match SymptomLog type with `swelling` and `fever`.
    setNewLog({ pain: 1, swelling: false, redness: false, fever: false, notes: '' });
  };

  const chartData = useMemo(() => bite.symptomLogs.map(log => ({
    date: new Date(log.date).toLocaleDateString(),
    pain: log.pain,
  })), [bite.symptomLogs]);

  return (
    <div className="p-6 space-y-6">
      <div className="bg-white p-4 rounded-lg shadow-md">
        <h2 className="text-xl font-bold mb-2">{bite.analysisResult.identifiedInsect}</h2>
        <p className="text-sm text-gray-500 mb-4">{new Date(bite.date).toLocaleString()}</p>
        <div className="grid grid-cols-2 gap-4">
          <img src={bite.photo} alt="Bite" className="w-full rounded-lg" />
          <div>
            <p><strong>Location:</strong> {bite.location}</p>
            <p><strong>Initial Symptoms:</strong> {bite.initialSymptoms}</p>
            <p><strong>Risk:</strong> {bite.analysisResult.riskLevel}</p>
          </div>
        </div>
      </div>

      <div className="bg-white p-4 rounded-lg shadow-md">
        <div className="flex justify-between items-center mb-2">
            <h2 className="text-xl font-bold">Symptom History</h2>
            <button onClick={() => setShowLogForm(!showLogForm)} className="text-medical-blue font-semibold text-sm">
            {showLogForm ? 'Cancel' : '+ Add Details'}
            </button>
        </div>

        {showLogForm && (
            <form onSubmit={handleAddLog} className="space-y-4 p-4 border-t mt-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700">Pain (1-10): {newLog.pain}</label>
                    <input type="range" min="1" max="10" value={newLog.pain} onChange={e => setNewLog({...newLog, pain: +e.target.value})} className="w-full" />
                </div>
                <div className="space-y-2">
                    {/* Fix: Changed from `smallBumps` to `swelling` to match SymptomLog type. */}
                    <label className="flex items-center">
                        <input type="checkbox" checked={newLog.swelling} onChange={e => setNewLog({...newLog, swelling: e.target.checked})} className="h-5 w-5 rounded border-gray-300 text-medical-blue focus:ring-medical-blue" />
                        <span className="ml-3 text-gray-700">Swelling</span>
                    </label>
                    <label className="flex items-center">
                        <input type="checkbox" checked={newLog.redness} onChange={e => setNewLog({...newLog, redness: e.target.checked})} className="h-5 w-5 rounded border-gray-300 text-medical-blue focus:ring-medical-blue" />
                        <span className="ml-3 text-gray-700">Redness</span>
                    </label>
                    {/* Fix: Changed from `itching` to `fever` to match SymptomLog type. */}
                    <label className="flex items-center">
                        <input type="checkbox" checked={newLog.fever} onChange={e => setNewLog({...newLog, fever: e.target.checked})} className="h-5 w-5 rounded border-gray-300 text-medical-blue focus:ring-medical-blue" />
                        <span className="ml-3 text-gray-700">Fever</span>
                    </label>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mt-2">Additional Notes</label>
                    <textarea value={newLog.notes} onChange={e => setNewLog({...newLog, notes: e.target.value})} placeholder="e.g., area feels warm..." className="w-full p-2 border rounded-md mt-1"></textarea>
                </div>
                <button type="submit" className="w-full bg-medical-blue text-white py-2 rounded-md">Save Details</button>
            </form>
        )}
        
        {bite.symptomLogs.length > 0 && (
          <div className="mt-4">
            <h3 className="font-semibold mb-2">Pain Progression</h3>
            <div style={{ width: '100%', height: 200 }}>
              <ResponsiveContainer>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis domain={[0, 10]} />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="pain" stroke="#2563EB" activeDot={{ r: 8 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        <div className="space-y-2 mt-4 max-h-60 overflow-y-auto">
            {bite.symptomLogs.slice().reverse().map(log => (
                <div key={log.date} className="p-3 bg-gray-50 rounded-md text-sm">
                    <p className="font-semibold">{new Date(log.date).toLocaleString()}</p>
                    {/* Fix: Updated symptom display to use `swelling` and `fever` instead of `smallBumps` and `itching`. */}
                    <p>Pain: {log.pain}/10 | Swelling: {log.swelling ? 'Yes' : 'No'} | Redness: {log.redness ? 'Yes' : 'No'} | Fever: {log.fever ? 'Yes' : 'No'}</p>
                    {log.notes && <p className="mt-1 text-gray-600">Notes: {log.notes}</p>}
                </div>
            ))}
        </div>
      </div>
      
      <div className="bg-yellow-50 border-l-4 border-warning-amber p-4 rounded-md">
        <h4 className="font-bold text-yellow-800">Medical Disclaimer:</h4>
        <p className="mt-2 text-sm text-yellow-700">
          This app provides informational guidance only and is NOT a substitute for professional medical advice, diagnosis, or treatment. AI analysis has limitations and may not be accurate. Always consult a qualified healthcare provider for any medical concerns. If you experience severe symptoms, allergic reactions, signs of infection, or fever, consult a doctor immediately or contact emergency services.
        </p>
      </div>
    </div>
  );
};


// EmergencyPage
const EmergencyPage: React.FC = () => {
    const [location, setLocation] = useState<{lat: number, lon: number} | null>(null);
    
    useEffect(() => {
        if(navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(position => {
                setLocation({lat: position.coords.latitude, lon: position.coords.longitude});
            }, () => {
                console.error("Geolocation is not supported by this browser or permission denied.");
            });
        }
    }, [])

    const mapsUrl = location 
        ? `https://www.google.com/maps/search/hospital/@${location.lat},${location.lon},14z`
        : `https://www.google.com/maps/search/hospital/`;

    return (
        <div className="p-6 space-y-6">
            <div className="text-center">
                <h2 className="text-3xl font-bold text-safety-red">Emergency Resources</h2>
                <p className="text-gray-600 mt-1">For immediate, life-threatening emergencies.</p>
            </div>

            <a href="tel:911" className="flex items-center justify-center w-full bg-safety-red text-white p-6 rounded-lg shadow-lg hover:bg-red-700 transition-colors">
                {ICONS.phone}
                <span className="ml-4 text-2xl font-bold">CALL 911</span>
            </a>

            <a href="tel:1-800-222-1222" className="flex items-center w-full bg-white p-4 rounded-lg shadow-md hover:bg-gray-50 transition-colors">
                {ICONS.poison}
                <div className="ml-4">
                    <h3 className="font-bold text-gray-800">Poison Control</h3>
                    <p className="text-gray-600">1-800-222-1222</p>
                </div>
            </a>
            
            <div className="bg-white p-4 rounded-lg shadow-md">
                <h3 className="font-bold text-gray-800 mb-2">Nearby Hospitals</h3>
                 <div className="w-full h-64 bg-gray-200 rounded-md overflow-hidden">
                    <iframe
                        src={mapsUrl}
                        width="100%"
                        height="100%"
                        style={{ border: 0 }}
                        allowFullScreen={false}
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                        title="Nearby Hospitals Map"
                    ></iframe>
                </div>
                 <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-medical-blue font-semibold hover:underline">
                    Open in Google Maps
                </a>
            </div>
        </div>
    );
};

// MorePage
const MorePage: React.FC<{
  user: User | null;
  setUser: (user: User | null) => void;
}> = ({ user, setUser }) => {
    const [view, setView] = useState<'signin' | 'signup'>('signin');
    const [formData, setFormData] = useState({ name: '', email: '', patientId: '', password: '' });

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { id, value } = e.target;
        setFormData(prev => ({ ...prev, [id]: value }));
    };

    const handleSignIn = (e: React.FormEvent) => {
        e.preventDefault();
        // In a real app, this would involve API calls. Here, we simulate by checking local storage.
        // This is a mock implementation.
        const storedUsers: User[] = JSON.parse(localStorage.getItem('app_users') || '[]');
        const existingUser = storedUsers.find(u => u.patientId === formData.patientId);
        if (existingUser) {
            setUser(existingUser);
        } else {
            alert('Sign-in failed. Patient ID not found. Please sign up.');
        }
    };

    const handleSignUp = (e: React.FormEvent) => {
        e.preventDefault();
        const { name, email, patientId } = formData;
        if (name && email && patientId) {
            const newUser: User = { name, email, patientId };
            // Persist user to a list of users in local storage for demo purposes
            const storedUsers: User[] = JSON.parse(localStorage.getItem('app_users') || '[]');
            if (storedUsers.some(u => u.patientId === patientId)) {
                alert('A user with this Patient ID already exists.');
                return;
            }
            localStorage.setItem('app_users', JSON.stringify([...storedUsers, newUser]));
            setUser(newUser);
        } else {
            alert('Please fill out all fields.');
        }
    };

    const handleSignOut = () => {
        setUser(null);
        setFormData({ name: '', email: '', patientId: '', password: '' });
    };

    if (user) {
        return (
            <div className="p-6 space-y-6">
                <div className="bg-white p-6 rounded-lg shadow-md">
                    <h2 className="text-2xl font-bold text-gray-800 mb-4">Profile Details</h2>
                    <div className="space-y-3 text-gray-700">
                        <p><strong>Name:</strong> {user.name}</p>
                        <p><strong>Email:</strong> {user.email}</p>
                        <p><strong>Patient ID:</strong> {user.patientId}</p>
                    </div>
                    <button
                        onClick={handleSignOut}
                        className="mt-6 w-full bg-safety-red text-white font-bold py-3 px-4 rounded-lg hover:bg-red-700 transition-colors"
                    >
                        Sign Out
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="p-6 space-y-6">
            <div className="bg-white p-6 rounded-lg shadow-md">
                <h2 className="text-2xl font-bold text-gray-800 mb-4">{view === 'signin' ? 'Sign In' : 'Sign Up'}</h2>
                <form onSubmit={view === 'signin' ? handleSignIn : handleSignUp} className="space-y-4">
                    {view === 'signup' && (
                        <>
                            <div>
                                <label htmlFor="name" className="font-semibold text-gray-700 block mb-2">Full Name</label>
                                <input id="name" type="text" value={formData.name} onChange={handleInputChange} placeholder="John Doe" className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-medical-blue" required />
                            </div>
                            <div>
                                <label htmlFor="email" className="font-semibold text-gray-700 block mb-2">Email Address</label>
                                <input id="email" type="email" value={formData.email} onChange={handleInputChange} placeholder="you@example.com" className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-medical-blue" required />
                            </div>
                        </>
                    )}
                    <div>
                        <label htmlFor="patientId" className="font-semibold text-gray-700 block mb-2">Patient ID</label>
                        <input id="patientId" type="text" value={formData.patientId} onChange={handleInputChange} placeholder="Enter your patient ID" className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-medical-blue" required />
                    </div>
                    <div>
                        <label htmlFor="password"  className="font-semibold text-gray-700 block mb-2">Password</label>
                        <input id="password" type="password" value={formData.password} onChange={handleInputChange} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-medical-blue" required />
                    </div>
                    <button type="submit" className="w-full bg-medical-blue text-white font-bold py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors">
                        {view === 'signin' ? 'Sign In' : 'Sign Up'}
                    </button>
                </form>
                <button onClick={() => setView(view === 'signin' ? 'signup' : 'signin')} className="mt-4 w-full text-center text-medical-blue hover:underline">
                    {view === 'signin' ? 'Need an account? Sign Up' : 'Already have an account? Sign In'}
                </button>
            </div>
        </div>
    );
};


// Main App Component
const App: React.FC = () => {
  const [disclaimerAccepted, setDisclaimerAccepted] = useLocalStorage('disclaimerAccepted', false);
  const [page, setPage] = useState<Page>(Page.Home);
  const [historyStack, setHistoryStack] = useState<Page[]>([Page.Home]);
  
  const [user, setUser] = useLocalStorage<User | null>('currentUser', null);
  const [bites, setBites] = useLocalStorage<Bite[]>('bites', []);
  const [activeBiteId, setActiveBiteId] = useState<string | null>(null);
  const [analysisData, setAnalysisData] = useState<{ photo: string; location: string; symptoms: string } | null>(null);
  
  const navigate = (newPage: Page) => {
    setHistoryStack(prev => [...prev, newPage]);
    setPage(newPage);
  }

  const goBack = () => {
      if (historyStack.length > 1) {
          const newStack = [...historyStack];
          newStack.pop(); // remove current page
          const prevPage = newStack[newStack.length - 1];
          setHistoryStack(newStack);
          setPage(prevPage);
      } else {
          setPage(Page.Home);
      }
  };

  const addBite = (bite: Bite) => {
    setBites(prev => [bite, ...prev]);
  };
  
  const updateBite = (updatedBite: Bite) => {
    setBites(prev => prev.map(b => b.id === updatedBite.id ? updatedBite : b));
  };
  
  const activeBite = bites.find(b => b.id === activeBiteId);

  const renderPage = () => {
    switch (page) {
      case Page.Home:
        return <HomePage setPage={navigate} />;
      case Page.Scan:
        return <ScanPage setPage={navigate} setAnalysisData={setAnalysisData} />;
      case Page.Analysis:
        return <AnalysisPage setPage={navigate} analysisData={analysisData} addBite={addBite} />;
      case Page.MyBites:
        return <MyBitesPage bites={bites} setPage={navigate} setActiveBiteId={setActiveBiteId} />;
      case Page.BiteDetail:
        return <BiteDetailPage bite={activeBite} updateBite={updateBite}/>;
      case Page.Emergency:
        return <EmergencyPage />;
      case Page.More:
        return <MorePage user={user} setUser={setUser} />;
      default:
        return <HomePage setPage={navigate} />;
    }
  };

  if (!disclaimerAccepted) {
    return <MedicalDisclaimer onAccept={() => setDisclaimerAccepted(true)} />;
  }

  return (
    <div className="bg-gray-100 min-h-screen flex flex-col">
      <Header page={page} setPage={navigate} goBack={goBack} />
      <main className="flex-grow container mx-auto pb-20">
        {renderPage()}
      </main>
      <Chatbot />
      <BottomNav activePage={page} setPage={navigate} />
    </div>
  );
};

export default App;