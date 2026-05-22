/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Moon, 
  Sun, 
  Clock, 
  BookOpen, 
  RotateCcw, 
  Compass, 
  Quote, 
  MapPin, 
  ChevronRight, 
  Search,
  Menu,
  X,
  ChevronLeft,
  Settings,
  Bookmark
} from 'lucide-react';

// --- Mock Data ---

const PRAYER_TIMES = [
  { name: 'Fajr', time: '04:45 AM' },
  { name: 'Dhuhr', time: '12:15 PM' },
  { name: 'Asr', time: '03:45 PM' },
  { name: 'Maghrib', time: '06:30 PM' },
  { name: 'Isha', time: '08:00 PM' },
];

const SURAHS = [
  { id: 1, name: 'Al-Fatihah', arabic: 'الفاتحة', verses: 7, meaning: 'The Opening' },
  { id: 2, name: 'Al-Baqarah', arabic: 'البقرة', verses: 286, meaning: 'The Cow' },
  { id: 3, name: 'Ali \'Imran', arabic: 'آل عمران', verses: 200, meaning: 'Family of Imran' },
  { id: 4, name: 'An-Nisa', arabic: 'النساء', verses: 176, meaning: 'The Women' },
  { id: 5, name: 'Al-Ma\'idah', arabic: 'المائدة', verses: 120, meaning: 'The Table Spread' },
  { id: 112, name: 'Al-Ikhlas', arabic: 'الإخلاص', verses: 4, meaning: 'The Sincerity' },
  { id: 113, name: 'Al-Falaq', arabic: 'الفلق', verses: 5, meaning: 'The Daybreak' },
  { id: 114, name: 'An-Nas', arabic: 'الناس', verses: 6, meaning: 'Mankind' },
];

const QUOTES = [
  { text: "The best among you are those who have the best manners and character.", source: "Prophet Muhammad (PBUH)" },
  { text: "Be kind, for whenever kindness becomes part of something, it beautifies it.", source: "Prophet Muhammad (PBUH)" },
  { text: "Allah does not look at your appearance or wealth, but He looks at your hearts and your deeds.", source: "Prophet Muhammad (PBUH)" },
  { text: "The strongest among you is the one who controls his anger.", source: "Prophet Muhammad (PBUH)" },
  { text: "Speak good or remain silent.", source: "Prophet Muhammad (PBUH)" },
];

// --- Components ---

const Navbar = ({ activeTab, setActiveTab, isDark, setIsDark }: any) => {
  const tabs = [
    { id: 'prayer', icon: Clock, label: 'Dashboard' },
    { id: 'quran', icon: BookOpen, label: 'Al-Quran' },
    { id: 'tasbeeh', icon: RotateCcw, label: 'Tasbeeh' },
    { id: 'qibla', icon: Compass, label: 'Qibla Finder' },
  ];

  return (
    <>
      {/* Sidebar for Desktop */}
      <nav className="hidden md:flex fixed left-0 top-0 bottom-0 w-64 bg-emerald text-white flex-col p-10 justify-between z-50 shadow-2xl">
        <div>
          <div className="font-serif text-2xl font-bold text-gold mb-12 flex flex-col gap-1">
            <span className="font-arabic text-4xl">اسلامی رہنما</span>
            <span className="tracking-tight">Islami Rehnuma</span>
          </div>
          <ul className="space-y-2">
            {tabs.map((tab) => (
              <li
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`sidebar-item ${activeTab === tab.id ? 'active' : ''}`}
              >
                <tab.icon size={20} />
                <span className="text-sm tracking-wide">{tab.label}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="space-y-4">
          <button
            onClick={() => setIsDark(!isDark)}
            className="flex items-center gap-3 text-white/60 hover:text-white transition-colors w-full text-left"
          >
            {isDark ? <Sun size={20} /> : <Moon size={20} />}
            <span className="text-sm uppercase tracking-widest">{isDark ? 'Light' : 'Dark'} Mode</span>
          </button>
          <div className="text-white/40 text-[10px] uppercase tracking-widest pt-4 border-t border-white/10">
            v1.0.0
          </div>
        </div>
      </nav>

      {/* Bottom Nav for Mobile */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 px-4 pb-6">
        <div className="mx-auto max-w-md bg-emerald/95 backdrop-blur-md text-white flex items-center justify-around p-2 rounded-[32px] shadow-2xl border border-white/10">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-col items-center gap-1 p-3 rounded-2xl transition-all duration-300 ${
                activeTab === tab.id 
                  ? 'text-gold scale-110 bg-white/5' 
                  : 'text-white/60'
              }`}
            >
              <tab.icon size={20} />
              <span className="text-[10px] font-bold uppercase tracking-widest">{tab.label.split(' ')[0]}</span>
            </button>
          ))}
          <button
            onClick={() => setIsDark(!isDark)}
            className="p-3 text-white/60 transition-colors"
          >
            {isDark ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>
      </nav>
    </>
  );
};

const PrayerTimes = ({ nextPrayer: initialNextPrayer }: { nextPrayer: any }) => {
  const [city, setCity] = useState('London');
  const [country, setCountry] = useState('UK');
  const [prayerTimes, setPrayerTimes] = useState(PRAYER_TIMES);
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [tempCity, setTempCity] = useState(city);
  const [tempCountry, setTempCountry] = useState(country);

  const fetchPrayerTimes = async (targetCity: string, targetCountry: string) => {
    setLoading(true);
    try {
      const response = await fetch(`https://api.aladhan.com/v1/timingsByCity?city=${targetCity}&country=${targetCountry}&method=2`);
      const data = await response.json();
      if (data.code === 200) {
        const timings = data.data.timings;
        const formatted = [
          { name: 'Fajr', time: timings.Fajr },
          { name: 'Dhuhr', time: timings.Dhuhr },
          { name: 'Asr', time: timings.Asr },
          { name: 'Maghrib', time: timings.Maghrib },
          { name: 'Isha', time: timings.Isha },
        ];
        setPrayerTimes(formatted);
        setCity(targetCity);
        setCountry(targetCountry);
        setIsEditing(false);
      }
    } catch (error) {
      console.error('Error fetching prayer times:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPrayerTimes(city, country);
  }, []);

  const handleUpdateLocation = (e: React.FormEvent) => {
    e.preventDefault();
    fetchPrayerTimes(tempCity, tempCountry);
  };

  return (
    <div className="space-y-6">
      {/* Kaaba Hero Image */}
      <div className="relative h-48 md:h-64 rounded-[32px] overflow-hidden shadow-2xl group">
        <img 
          src="https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?auto=format&fit=crop&w=1200&q=80" 
          alt="Holy Kaaba" 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-emerald/80 via-emerald/20 to-transparent" />
        <div className="absolute bottom-6 left-8 text-white">
          <p className="text-[10px] uppercase tracking-[0.4em] font-bold opacity-80 mb-1">Prayer Times in</p>
          <h3 className="text-4xl font-serif font-medium text-gold">{city}</h3>
          <p className="text-sm font-mono opacity-90">{country}</p>
        </div>
      </div>

      <div className="card">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-serif text-xl text-emerald">Daily Prayers</h3>
          <button 
            onClick={() => setIsEditing(!isEditing)}
            className="text-xs text-gold font-bold uppercase tracking-widest hover:opacity-80 transition-opacity flex items-center gap-1"
          >
            <MapPin size={12} /> {isEditing ? 'Cancel' : 'Change City'}
          </button>
        </div>

        {isEditing && (
          <form onSubmit={handleUpdateLocation} className="mb-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input 
              type="text" 
              placeholder="City (e.g. Karachi)"
              value={tempCity}
              onChange={(e) => setTempCity(e.target.value)}
              className="px-4 py-2 rounded-xl bg-slate-50 border border-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-gold/20"
            />
            <input 
              type="text" 
              placeholder="Country (e.g. Pakistan)"
              value={tempCountry}
              onChange={(e) => setTempCountry(e.target.value)}
              className="px-4 py-2 rounded-xl bg-slate-50 border border-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-gold/20"
            />
            <button 
              type="submit"
              disabled={loading}
              className="bg-emerald text-white py-2 rounded-xl text-sm font-bold hover:bg-emerald/90 transition-all disabled:opacity-50"
            >
              {loading ? 'Updating...' : 'Update'}
            </button>
          </form>
        )}

        {loading ? (
          <div className="flex justify-center py-8">
            <div className="w-8 h-8 border-4 border-gold border-t-emerald rounded-full animate-spin" />
          </div>
        ) : (
          <div className="grid grid-cols-5 gap-3">
            {prayerTimes.map((prayer) => (
              <div
                key={prayer.name}
                className={`prayer-item ${prayer.name === initialNextPrayer.name ? 'active' : ''}`}
              >
                <div className="text-[10px] uppercase tracking-wider mb-2 opacity-70">{prayer.name}</div>
                <div className="text-lg font-bold">{prayer.time}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const QuranView = ({ bookmarks, toggleBookmark }: { bookmarks: any[], toggleBookmark: any }) => {
  const [surahs, setSurahs] = useState<any[]>([]);
  const [selectedSurah, setSelectedSurah] = useState<any>(null);
  const [verses, setVerses] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [playingAudio, setPlayingAudio] = useState<string | null>(null);
  const [showBookmarks, setShowBookmarks] = useState(false);

  useEffect(() => {
    const fetchSurahs = async () => {
      try {
        const response = await fetch('https://api.alquran.cloud/v1/surah');
        const data = await response.json();
        setSurahs(data.data);
      } catch (error) {
        console.error('Error fetching surahs:', error);
      }
    };
    fetchSurahs();
  }, []);

  const fetchSurahDetails = async (id: number) => {
    setLoading(true);
    setSelectedSurah(surahs.find(s => s.number === id));
    try {
      // Fetching Arabic text, English translation, Urdu translation, and Audio (Alafasy)
      const response = await fetch(`https://api.alquran.cloud/v1/surah/${id}/editions/quran-uthmani,en.sahih,ur.jalandhry,ar.alafasy`);
      const data = await response.json();
      
      const arabic = data.data[0].ayahs;
      const english = data.data[1].ayahs;
      const urdu = data.data[2].ayahs;
      const audio = data.data[3].ayahs;

      const combined = arabic.map((ayah: any, index: number) => ({
        number: ayah.numberInSurah,
        surahNumber: id,
        surahName: surahs.find(s => s.number === id).englishName,
        text: ayah.text,
        translation: english[index].text,
        urduTranslation: urdu[index].text,
        audio: audio[index].audio
      }));

      setVerses(combined);
    } catch (error) {
      console.error('Error fetching surah details:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredSurahs = useMemo(() => {
    return surahs.filter(s => 
      s.englishName.toLowerCase().includes(searchQuery.toLowerCase()) || 
      s.englishNameTranslation.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [surahs, searchQuery]);

  const playAudio = (url: string) => {
    if (playingAudio === url) {
      setPlayingAudio(null);
      return;
    }
    setPlayingAudio(url);
    const audio = new Audio(url);
    audio.play();
    audio.onended = () => setPlayingAudio(null);
  };

  const isBookmarked = (ayah: any) => {
    return bookmarks.some((b: any) => b.surahNumber === ayah.surahNumber && b.number === ayah.number);
  };

  if (showBookmarks) {
    return (
      <div className="space-y-6">
        <button 
          onClick={() => setShowBookmarks(false)}
          className="flex items-center gap-2 text-text-light hover:text-emerald transition-colors"
        >
          <ChevronLeft size={20} />
          <span>Back to Quran</span>
        </button>

        <div className="text-center space-y-2">
          <h2 className="font-serif text-3xl text-emerald">My Bookmarks</h2>
          <p className="text-sm text-text-light">Saved Quran Verses</p>
        </div>

        {bookmarks.length === 0 ? (
          <div className="card text-center py-20 space-y-4">
            <Bookmark size={48} className="mx-auto text-slate-200" />
            <p className="text-text-light">No bookmarks yet. Save verses to see them here.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {bookmarks.map((ayah: any) => (
              <div key={`${ayah.surahNumber}-${ayah.number}`} className="card space-y-6 group hover:shadow-xl transition-shadow border-emerald/5">
                <div className="flex justify-between items-start gap-4">
                  <div className="flex gap-2">
                    <button 
                      onClick={() => playAudio(ayah.audio)}
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all shadow-sm ${
                        playingAudio === ayah.audio ? 'bg-emerald text-white scale-110' : 'bg-gold/10 text-gold hover:bg-gold hover:text-white'
                      }`}
                    >
                      {playingAudio === ayah.audio ? <RotateCcw size={20} className="animate-spin" /> : <Clock size={20} />}
                    </button>
                    <button 
                      onClick={() => toggleBookmark('quran', ayah)}
                      className="w-12 h-12 rounded-2xl flex items-center justify-center transition-all shadow-sm bg-emerald text-white"
                    >
                      <Bookmark size={20} fill="currentColor" />
                    </button>
                  </div>
                  <div className="text-right flex-1">
                    <p className="text-[10px] uppercase tracking-widest text-gold font-bold mb-2">{ayah.surahName} • Verse {ayah.number}</p>
                    <p className="font-arabic text-4xl leading-[2] text-slate-800 dark:text-slate-100">
                      {ayah.text}
                    </p>
                  </div>
                </div>
                <div className="space-y-4 border-t border-slate-100 pt-6">
                  <p className="font-arabic text-3xl text-right leading-[1.8] text-emerald dark:text-gold/90">
                    {ayah.urduTranslation}
                  </p>
                  <p className="text-base italic text-text-light leading-relaxed font-serif">
                    {ayah.translation}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (selectedSurah) {
    return (
      <div className="space-y-6">
        <button 
          onClick={() => { setSelectedSurah(null); setVerses([]); }}
          className="flex items-center gap-2 text-text-light hover:text-emerald transition-colors"
        >
          <ChevronLeft size={20} />
          <span>Back to Surah List</span>
        </button>

        <div className="text-center space-y-4">
          <h2 className="font-arabic text-6xl text-gold">{selectedSurah.name}</h2>
          <h3 className="font-serif text-3xl">{selectedSurah.englishName}</h3>
          <p className="text-sm uppercase tracking-widest opacity-60">
            {selectedSurah.englishNameTranslation} • {selectedSurah.numberOfAyahs} Verses
          </p>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-4">
            <div className="w-12 h-12 border-4 border-gold border-t-emerald rounded-full animate-spin" />
            <p className="text-sm font-medium text-emerald animate-pulse">Loading Verses...</p>
          </div>
        ) : (
          <div className="space-y-6">
            {verses.map((ayah) => (
              <div key={ayah.number} className="card space-y-6 group hover:shadow-xl transition-shadow border-emerald/5">
                <div className="flex justify-between items-start gap-4">
                  <div className="flex gap-2">
                    <button 
                      onClick={() => playAudio(ayah.audio)}
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all shadow-sm ${
                        playingAudio === ayah.audio ? 'bg-emerald text-white scale-110' : 'bg-gold/10 text-gold hover:bg-gold hover:text-white'
                      }`}
                    >
                      {playingAudio === ayah.audio ? <RotateCcw size={20} className="animate-spin" /> : <Clock size={20} />}
                    </button>
                    <button 
                      onClick={() => toggleBookmark('quran', ayah)}
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all shadow-sm ${
                        isBookmarked(ayah) ? 'bg-emerald text-white' : 'bg-slate-50 text-text-light hover:bg-emerald/10 hover:text-emerald'
                      }`}
                    >
                      <Bookmark size={20} fill={isBookmarked(ayah) ? "currentColor" : "none"} />
                    </button>
                  </div>
                  <p className="font-arabic text-4xl text-right leading-[2] flex-1 text-slate-800 dark:text-slate-100">
                    {ayah.text} <span className="text-gold font-serif text-base ml-2 bg-gold/5 px-2 py-1 rounded-lg">({ayah.number})</span>
                  </p>
                </div>
                <div className="space-y-4 border-t border-slate-100 pt-6">
                  <p className="font-arabic text-3xl text-right leading-[1.8] text-emerald dark:text-gold/90">
                    {ayah.urduTranslation}
                  </p>
                  <p className="text-base italic text-text-light leading-relaxed font-serif">
                    {ayah.translation}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="card space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="font-serif text-xl text-emerald">Read Quran</h3>
        <button 
          onClick={() => setShowBookmarks(true)}
          className="flex items-center gap-1.5 text-[10px] text-gold uppercase tracking-widest font-bold hover:opacity-80 transition-opacity"
        >
          <Bookmark size={12} fill="currentColor" />
          Bookmarks ({bookmarks.length})
        </button>
      </div>
      
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-text-light/40" size={16} />
        <input 
          type="text" 
          placeholder="Search Surah (e.g. Al-Fatihah) with Urdu Translation..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald/10 transition-all dark:bg-slate-800/50"
        />
      </div>

      <div className="space-y-2.5 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
        {filteredSurahs.map((surah) => (
          <button
            key={surah.number}
            onClick={() => fetchSurahDetails(surah.number)}
            className="w-full flex items-center justify-between p-4 rounded-xl bg-slate-50 hover:bg-slate-100 transition-all text-left group dark:bg-slate-800/30 dark:hover:bg-slate-800/50"
          >
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-gold text-white rounded-lg flex items-center justify-center text-sm font-bold shadow-sm group-hover:scale-110 transition-transform">
                {surah.number}
              </div>
              <div>
                <p className="font-semibold text-base">{surah.englishName}</p>
                <p className="text-[10px] text-text-light uppercase tracking-wider">{surah.englishNameTranslation} • {surah.numberOfAyahs} Verses</p>
              </div>
            </div>
            <div className="font-arabic text-2xl text-emerald group-hover:text-gold transition-colors">{surah.name}</div>
          </button>
        ))}
      </div>
    </div>
  );
};

const DHIKR_PHRASES = [
  { arabic: 'سُبْحَانَ ٱللَّٰهِ', english: 'SubhanAllah', translation: 'Glory be to Allah' },
  { arabic: 'ٱلْحَمْدُ لِلَّٰهِ', english: 'Alhamdulillah', translation: 'Praise be to Allah' },
  { arabic: 'ٱللَّٰهُ أَكْبَرُ', english: 'Allahu Akbar', translation: 'Allah is the Greatest' },
  { arabic: 'لَا إِلَٰهَ إِلَّا ٱللَّٰهُ', english: 'La ilaha illallah', translation: 'There is no god but Allah' },
  { arabic: 'أَسْتَغْفِرُ ٱللَّٰهَ', english: 'Astaghfirullah', translation: 'I seek forgiveness from Allah' },
];

const RECITERS = [
  { id: 'alafasy', name: 'Mishary Rashid Alafasy' },
  { id: 'shuraim', name: 'Saud Al-Shuraim' },
  { id: 'sudais', name: 'Abdul Rahman Al-Sudais' },
];

const Tasbeeh = () => {
  const [count, setCount] = useState(0);
  const [target, setTarget] = useState(33);
  const [selectedDhikr, setSelectedDhikr] = useState(DHIKR_PHRASES[0]);
  const [selectedReciter, setSelectedReciter] = useState(RECITERS[0]);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  return (
    <div className="card relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 bg-gold/5 rounded-full -translate-y-1/2 translate-x-1/2" />
      
      <div className="flex justify-between items-center mb-8 relative z-10">
        <h3 className="font-serif text-2xl text-emerald">Digital Tasbeeh</h3>
        <button 
          onClick={() => setIsSettingsOpen(true)}
          className="p-2 rounded-xl bg-slate-50 text-text-light hover:text-gold hover:bg-gold/5 transition-all"
        >
          <Settings size={20} />
        </button>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-10 relative z-10">
        <div className="flex-1 space-y-4 text-center sm:text-left">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-text-light mb-1">Current Dhikr</p>
            <p className="text-3xl font-arabic text-emerald leading-tight">{selectedDhikr.arabic}</p>
            <p className="text-sm text-gold font-medium">{selectedDhikr.english}</p>
          </div>
          <div className="flex flex-wrap gap-3 justify-center sm:justify-start">
            <button 
              onClick={() => setCount(0)}
              className="px-4 py-2 bg-emerald text-white rounded-xl text-xs font-bold hover:bg-emerald/90 transition-all shadow-md flex items-center gap-2"
            >
              <RotateCcw size={14} /> Reset
            </button>
          </div>
        </div>
        
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => setCount(count + 1)}
          className="relative w-56 h-56 rounded-full flex items-center justify-center group transition-all"
        >
          {/* Circular Progress Bar */}
          <svg className="absolute inset-0 w-full h-full -rotate-90 drop-shadow-md">
            <circle
              cx="112"
              cy="112"
              r="100"
              fill="none"
              stroke="currentColor"
              strokeWidth="12"
              className="text-gold/10"
            />
            <motion.circle
              cx="112"
              cy="112"
              r="100"
              fill="none"
              stroke="currentColor"
              strokeWidth="12"
              strokeDasharray="628.318"
              initial={{ strokeDashoffset: 628.318 }}
              animate={{ strokeDashoffset: 628.318 - (628.318 * (count % target)) / target }}
              transition={{ type: "spring", stiffness: 60, damping: 15 }}
              className="text-gold"
              strokeLinecap="round"
            />
          </svg>

          {/* Inner Circle Content */}
          <div className="relative z-10 w-44 h-44 rounded-full bg-white dark:bg-slate-800 shadow-xl flex flex-col items-center justify-center border border-slate-50 dark:border-slate-700">
            <span className="text-[10px] uppercase tracking-[0.3em] text-text-light mb-1 font-bold">Count</span>
            <div className="flex flex-col items-center">
              <span className="text-6xl font-arabic font-bold text-emerald dark:text-gold leading-none">
                {count.toLocaleString('ar-EG')}
              </span>
              <span className="text-xl font-serif font-medium text-text-light/40 mt-1">
                {count}
              </span>
            </div>
            <div className="mt-2 px-3 py-1 bg-emerald/5 rounded-full">
              <span className="text-[10px] font-bold text-emerald uppercase tracking-wider">
                Goal: {target}
              </span>
            </div>
          </div>
          
          {/* Decorative Ring */}
          <div className="absolute inset-0 rounded-full border-2 border-gold/5 scale-110 group-hover:scale-105 transition-transform duration-500" />
        </motion.button>
      </div>

      {/* Settings Modal */}
      {isSettingsOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-emerald/20 backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="bg-white dark:bg-slate-900 w-full max-w-md rounded-[32px] shadow-2xl overflow-hidden"
          >
            <div className="p-8 space-y-8">
              <div className="flex justify-between items-center">
                <h4 className="font-serif text-2xl text-emerald">Tasbeeh Settings</h4>
                <button 
                  onClick={() => setIsSettingsOpen(false)}
                  className="p-2 hover:bg-slate-100 rounded-full transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-6">
                {/* Target Count */}
                <div className="space-y-3">
                  <p className="text-xs uppercase tracking-widest font-bold text-text-light">Target Count</p>
                  <div className="grid grid-cols-4 gap-2">
                    {[33, 99, 100, 1000].map((t) => (
                      <button
                        key={t}
                        onClick={() => setTarget(t)}
                        className={`py-2 rounded-xl text-xs font-bold transition-all ${
                          target === t ? 'bg-gold text-white shadow-md' : 'bg-slate-50 text-text-light hover:bg-slate-100'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                  <input 
                    type="number" 
                    placeholder="Custom Target..."
                    value={target}
                    onChange={(e) => setTarget(Number(e.target.value))}
                    className="w-full px-4 py-2 rounded-xl bg-slate-50 border border-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-gold/20"
                  />
                </div>

                {/* Dhikr Selection */}
                <div className="space-y-3">
                  <p className="text-xs uppercase tracking-widest font-bold text-text-light">Select Dhikr</p>
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                    {DHIKR_PHRASES.map((phrase) => (
                      <button
                        key={phrase.english}
                        onClick={() => setSelectedDhikr(phrase)}
                        className={`w-full flex items-center justify-between p-3 rounded-xl transition-all text-left ${
                          selectedDhikr.english === phrase.english 
                            ? 'bg-emerald/5 border-emerald/20 border' 
                            : 'bg-slate-50 hover:bg-slate-100 border border-transparent'
                        }`}
                      >
                        <div>
                          <p className="font-bold text-sm text-emerald">{phrase.english}</p>
                          <p className="text-[10px] text-text-light">{phrase.translation}</p>
                        </div>
                        <p className="font-arabic text-lg text-gold">{phrase.arabic}</p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Reciter Selection */}
                <div className="space-y-3">
                  <p className="text-xs uppercase tracking-widest font-bold text-text-light">Reciter (Audio)</p>
                  <select 
                    value={selectedReciter.id}
                    onChange={(e) => setSelectedReciter(RECITERS.find(r => r.id === e.target.value) || RECITERS[0])}
                    className="w-full px-4 py-2 rounded-xl bg-slate-50 border border-slate-100 text-sm focus:outline-none"
                  >
                    {RECITERS.map((reciter) => (
                      <option key={reciter.id} value={reciter.id}>{reciter.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <button 
                onClick={() => setIsSettingsOpen(false)}
                className="w-full py-4 bg-emerald text-white rounded-2xl font-bold shadow-lg hover:bg-emerald/90 transition-all"
              >
                Save Settings
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

const Qibla = () => {
  return (
    <div className="card relative overflow-hidden group">
      <div className="absolute top-0 right-0 w-24 h-24 bg-emerald/5 rounded-full -translate-y-1/2 translate-x-1/2 group-hover:scale-150 transition-transform duration-700" />
      <div className="flex items-center gap-6 relative z-10">
        <div className="w-20 h-20 rounded-full border-4 border-emerald/10 flex items-center justify-center relative bg-cream shadow-inner">
          <motion.div 
            animate={{ rotate: 360 }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            className="absolute inset-2 border border-dashed border-emerald/20 rounded-full"
          />
          <div className="w-1 h-12 bg-gold rounded-full relative shadow-sm">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3 h-3 bg-gold rounded-full shadow-md" />
          </div>
          <div className="absolute -top-2 left-1/2 -translate-x-1/2 text-[8px] font-bold text-emerald">N</div>
        </div>
        <div className="space-y-1">
          <h3 className="font-serif text-xl text-emerald">Qibla Direction</h3>
          <p className="text-sm text-text-light flex items-center gap-1">
            <Compass size={14} className="text-gold" /> 118.6° SE from London
          </p>
          <div className="pt-2">
            <span className="px-2 py-0.5 bg-emerald/10 text-emerald text-[10px] font-bold rounded-full uppercase tracking-widest">
              Facing Kaaba
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

const DailyQuote = ({ bookmarks, toggleBookmark }: { bookmarks: any[], toggleBookmark: any }) => {
  const [quote, setQuote] = useState(QUOTES[0]);

  const refreshQuote = () => {
    const randomIndex = Math.floor(Math.random() * QUOTES.length);
    setQuote(QUOTES[randomIndex]);
  };

  const isBookmarked = bookmarks.some((b: any) => b.text === quote.text);

  return (
    <motion.div 
      whileHover={{ y: -5 }}
      className="card bg-emerald text-white group relative overflow-hidden border-none"
    >
      <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:rotate-12 transition-transform">
        <Quote size={80} />
      </div>
      <div className="relative z-10 space-y-6">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-1 h-8 bg-gold rounded-full" />
            <h3 className="font-serif text-xl text-gold">Daily Inspiration</h3>
          </div>
          <button 
            onClick={() => toggleBookmark('quotes', quote)}
            className={`p-2 rounded-xl transition-all ${
              isBookmarked ? 'bg-gold text-white' : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            <Bookmark size={18} fill={isBookmarked ? "currentColor" : "none"} />
          </button>
        </div>
        <p className="text-xl font-serif leading-relaxed italic opacity-95">
          "{quote.text}"
        </p>
        <div className="flex items-center justify-between pt-4 border-t border-white/10">
          <p className="text-xs uppercase tracking-[0.2em] font-bold text-gold">{quote.source}</p>
          <button onClick={refreshQuote} className="p-1 hover:bg-white/10 rounded-lg transition-colors">
            <RotateCcw size={16} className="opacity-40 group-hover:rotate-180 transition-transform duration-500" />
          </button>
        </div>
      </div>
    </motion.div>
  );
};

// --- Main App ---

export default function App() {
  const [activeTab, setActiveTab] = useState('prayer');
  const [isDark, setIsDark] = useState(false);
  const [hijriDate, setHijriDate] = useState('');
  const [bookmarks, setBookmarks] = useState<{ quran: any[], quotes: any[] }>(() => {
    const saved = localStorage.getItem('islami_rehnuma_bookmarks');
    return saved ? JSON.parse(saved) : { quran: [], quotes: [] };
  });

  useEffect(() => {
    localStorage.setItem('islami_rehnuma_bookmarks', JSON.stringify(bookmarks));
  }, [bookmarks]);

  const toggleBookmark = (type: 'quran' | 'quotes', item: any) => {
    setBookmarks(prev => {
      const list = prev[type];
      const exists = list.find((i: any) => 
        type === 'quran' 
          ? (i.surahNumber === item.surahNumber && i.number === item.number)
          : i.text === item.text
      );

      if (exists) {
        return {
          ...prev,
          [type]: list.filter((i: any) => 
            type === 'quran' 
              ? !(i.surahNumber === item.surahNumber && i.number === item.number)
              : i.text !== item.text
          )
        };
      } else {
        return {
          ...prev,
          [type]: [...list, item]
        };
      }
    });
  };

  useEffect(() => {
    // Simple Hijri date formatter (Intl.DateTimeFormat)
    const formatter = new Intl.DateTimeFormat('en-u-ca-islamic-uma', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
    setHijriDate(formatter.format(new Date()));
  }, []);

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  const nextPrayer = useMemo(() => {
    // In a real app, we'd compare current time with PRAYER_TIMES
    return PRAYER_TIMES[3]; // Mocking Maghrib as next
  }, []);

  return (
    <div className="flex min-h-screen bg-cream dark:bg-slate-950">
      <Navbar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        isDark={isDark} 
        setIsDark={setIsDark} 
      />

      <main className="flex-1 p-6 md:p-10 md:ml-64 grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-7xl mx-auto w-full">
        {/* Header */}
        <header className="lg:col-span-3 flex justify-between items-end mb-4">
          <div className="space-y-1">
            <p className="text-gold text-xs uppercase tracking-[0.3em] font-bold">{hijriDate}</p>
            <h1 className="font-serif text-4xl font-bold text-emerald dark:text-gold">
              Islami Rehnuma
            </h1>
          </div>
          <div className="text-right hidden sm:block">
            <p className="text-text-light text-[10px] uppercase tracking-widest">Current Location</p>
            <p className="font-bold text-sm">London, United Kingdom</p>
          </div>
        </header>

        {/* Dashboard View (Default) */}
        {activeTab === 'prayer' ? (
          <>
            <div className="lg:col-span-2 space-y-6">
              <PrayerTimes nextPrayer={nextPrayer} />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <DailyQuote bookmarks={bookmarks.quotes} toggleBookmark={toggleBookmark} />
                <Qibla />
              </div>
              <Tasbeeh />
            </div>
            <div className="lg:col-span-1">
              <QuranView bookmarks={bookmarks.quran} toggleBookmark={toggleBookmark} />
              <Qibla />
            </div>
          </>
        ) : (
          <div className="lg:col-span-3">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                {activeTab === 'quran' && <QuranView bookmarks={bookmarks.quran} toggleBookmark={toggleBookmark} />}
                {activeTab === 'tasbeeh' && <Tasbeeh />}
                {activeTab === 'qibla' && (
                  <div className="card max-w-md mx-auto">
                    <h3 className="font-serif text-xl text-emerald mb-6">Qibla Finder</h3>
                    <Qibla />
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        )}
      </main>
    </div>
  );
}
