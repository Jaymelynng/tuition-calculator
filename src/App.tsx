import { useState, useEffect } from 'react';
import { Gym, Kid, ClassSlot, Special } from './types';
import { supabase } from './supabase';
import './App.css';

interface FamilyInfo {
  parentName: string;
  parentEmail: string;
  parentPhone: string;
  familyName: string;
  notes: string;
}

function App() {
  // Supabase data
  const [gyms, setGyms] = useState<Gym[]>([]);
  const [selectedGym, setSelectedGym] = useState<Gym | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Quote state
  const [quoteStarted, setQuoteStarted] = useState(false);
  const [familyInfo, setFamilyInfo] = useState<FamilyInfo>({
    parentName: '',
    parentEmail: '',
    parentPhone: '',
    familyName: '',
    notes: ''
  });

  // Quick add kid state
  const [quickName, setQuickName] = useState('');
  const [quickAge, setQuickAge] = useState('');
  const [quickGender, setQuickGender] = useState<'girl' | 'boy'>('girl');
  const [quickProgram, setQuickProgram] = useState('');

  // Kids and calendar
  const [kids, setKids] = useState<Kid[]>([]);
  const [nextId, setNextId] = useState(1);
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [draggingSlot, setDraggingSlot] = useState<string | null>(null);

  // Edit kid popup
  const [showKidPopup, setShowKidPopup] = useState(false);
  const [editingKid, setEditingKid] = useState<Kid | null>(null);
  const [popupGender, setPopupGender] = useState<'girl' | 'boy'>('girl');
  const [popupName, setPopupName] = useState('');
  const [popupAge, setPopupAge] = useState('');
  const [popupClasses, setPopupClasses] = useState(1);
  const [popupAnnFee, setPopupAnnFee] = useState(true);
  const [popupSlots, setPopupSlots] = useState<{program: string | null, status: 'confirmed' | 'interested'}[]>([{program: null, status: 'confirmed'}]);

  // Saved quote
  const [savedQuoteId, setSavedQuoteId] = useState<string | null>(null);
  const [savedShortCode, setSavedShortCode] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);

  // Fetch gyms from Supabase
  useEffect(() => {
    async function fetchGyms() {
      try {
        const { data, error } = await supabase
          .from('tuition_gyms')
          .select('*')
          .order('name');

        if (error) throw error;

        const formattedGyms: Gym[] = data.map((g: any) => ({
          id: g.id,
          name: g.name,
          perClass: parseFloat(g.per_class),
          annFee: parseFloat(g.annual_fee),
          colors: {
            bgPrimary: g.bg_primary,
            bgSecondary: g.bg_secondary,
            accentPrimary: g.accent_primary,
            accentSecondary: g.accent_secondary,
            textOnDark: g.text_on_dark
          },
          programs: g.programs,
          phone: g.phone,
          email: g.email
        }));

        setGyms(formattedGyms);
        if (formattedGyms.length > 0) {
          setSelectedGym(formattedGyms[0]);
        }
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchGyms();
  }, []);

  // Apply theme when gym changes
  useEffect(() => {
    if (!selectedGym) return;
    const c = selectedGym.colors;
    document.documentElement.style.setProperty('--bg-primary', c.bgPrimary);
    document.documentElement.style.setProperty('--bg-secondary', c.bgSecondary);
    document.documentElement.style.setProperty('--accent-primary', c.accentPrimary);
    document.documentElement.style.setProperty('--accent-secondary', c.accentSecondary);
    document.documentElement.style.setProperty('--text-on-dark', c.textOnDark);
  }, [selectedGym]);

  // Loading and error states
  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner">⏳</div>
        <div>Loading gyms from database...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-screen">
        <div className="error-icon">❌</div>
        <div>Error connecting to database:</div>
        <div className="error-message">{error}</div>
        <div className="error-hint">Check your .env file and Supabase settings</div>
      </div>
    );
  }

  if (!selectedGym) {
    return (
      <div className="error-screen">
        <div>No gyms found in database</div>
      </div>
    );
  }

  // Handlers
  const handleGymChange = (gymId: string) => {
    const gym = gyms.find(g => g.id === gymId);
    if (gym) {
      setSelectedGym(gym);
      setKids(kids.map(k => ({
        ...k,
        classSlots: k.classSlots.map(s => ({ ...s, program: null }))
      })));
      setQuickProgram('');
    }
  };

  const startNewQuote = () => {
    setQuoteStarted(true);
    setFamilyInfo({ parentName: '', parentEmail: '', parentPhone: '', familyName: '', notes: '' });
    setKids([]);
    setNextId(1);
    setSavedQuoteId(null);
    setSavedShortCode(null);
  };

  const cancelQuote = () => {
    if (kids.length > 0 && !window.confirm('Discard this quote?')) return;
    setQuoteStarted(false);
    setKids([]);
    setFamilyInfo({ parentName: '', parentEmail: '', parentPhone: '', familyName: '', notes: '' });
  };

  // Quick add kid
  const quickAddKid = () => {
    if (!quickName.trim()) {
      alert('Enter a name');
      return;
    }

    const newKid: Kid = {
      id: nextId,
      gender: quickGender,
      name: quickName.trim(),
      age: quickAge ? parseInt(quickAge) : null,
      classSlots: [{
        program: quickProgram || null,
        status: 'confirmed',
        startDate: null,
        isSecondClass: false
      }],
      annFee: true
    };

    setKids([...kids, newKid]);
    setNextId(nextId + 1);
    setQuickName('');
    setQuickAge('');
  };

  // Edit kid popup functions
  const openEditKid = (kid: Kid) => {
    setEditingKid(kid);
    setPopupGender(kid.gender);
    setPopupName(kid.name);
    setPopupAge(kid.age?.toString() || '');
    setPopupClasses(kid.classSlots.length);
    setPopupAnnFee(kid.annFee);
    setPopupSlots(kid.classSlots.map(s => ({program: s.program, status: s.status})));
    setShowKidPopup(true);
  };

  const adjustClasses = (delta: number) => {
    const newCount = Math.max(1, Math.min(4, popupClasses + delta));
    const newSlots = [...popupSlots];
    while (newSlots.length < newCount) newSlots.push({program: null, status: 'confirmed'});
    while (newSlots.length > newCount) newSlots.pop();
    setPopupClasses(newCount);
    setPopupSlots(newSlots);
  };

  const setSlotProgram = (idx: number, program: string | null) => {
    const newSlots = [...popupSlots];
    newSlots[idx] = { ...newSlots[idx], program: newSlots[idx].program === program ? null : program };
    setPopupSlots(newSlots);
  };

  const setSlotStatus = (idx: number, status: 'confirmed' | 'interested') => {
    const newSlots = [...popupSlots];
    newSlots[idx] = { ...newSlots[idx], status };
    setPopupSlots(newSlots);
  };

  const confirmKid = () => {
    if (editingKid) {
      setKids(kids.map(k => {
        if (k.id !== editingKid.id) return k;
        const newSlots: ClassSlot[] = popupSlots.map((s, idx) => {
          const existing = k.classSlots[idx];
          return {
            program: s.program,
            status: s.status,
            startDate: existing?.startDate || null,
            isSecondClass: idx > 0
          };
        });
        return {
          ...k,
          gender: popupGender,
          name: popupName || k.name,
          age: popupAge ? parseInt(popupAge) : null,
          classSlots: newSlots,
          annFee: popupAnnFee
        };
      }));
    }
    setShowKidPopup(false);
  };

  const deleteKid = () => {
    if (editingKid) {
      setKids(kids.filter(k => k.id !== editingKid.id));
      setShowKidPopup(false);
    }
  };

  const removeKid = (kidId: number) => {
    setKids(kids.filter(k => k.id !== kidId));
  };

  // Calendar functions
  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const prevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };

  const nextMonthFn = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  };

  const countWeekdayFrom = (year: number, month: number, startDay: number, dayOfWeek: number): number => {
    let count = 0;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    for (let d = startDay; d <= daysInMonth; d++) {
      if (new Date(year, month, d).getDay() === dayOfWeek) count++;
    }
    return count;
  };

  const countWeekdayInMonth = (year: number, month: number, dayOfWeek: number): number => {
    let count = 0;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    for (let d = 1; d <= daysInMonth; d++) {
      if (new Date(year, month, d).getDay() === dayOfWeek) count++;
    }
    return count;
  };

  // Drag and drop
  const handleDragStart = (slotId: string) => setDraggingSlot(slotId);
  const handleDragEnd = () => setDraggingSlot(null);

  const handleDropOnDate = (dateKey: string) => {
    if (draggingSlot) {
      const [kidIdStr, slotIdxStr] = draggingSlot.split('-');
      const kidId = parseInt(kidIdStr);
      const slotIdx = parseInt(slotIdxStr);
      
      setKids(kids.map(k => {
        if (k.id !== kidId) return k;
        const newSlots = [...k.classSlots];
        newSlots[slotIdx] = { ...newSlots[slotIdx], startDate: dateKey };
        return { ...k, classSlots: newSlots };
      }));
    }
    setDraggingSlot(null);
  };

  const handleDropToWorkspace = () => {
    if (draggingSlot) {
      const [kidIdStr, slotIdxStr] = draggingSlot.split('-');
      const kidId = parseInt(kidIdStr);
      const slotIdx = parseInt(slotIdxStr);
      
      setKids(kids.map(k => {
        if (k.id !== kidId) return k;
        const newSlots = [...k.classSlots];
        newSlots[slotIdx] = { ...newSlots[slotIdx], startDate: null };
        return { ...k, classSlots: newSlots };
      }));
    }
    setDraggingSlot(null);
  };

  // Calculate quote
  const calculateQuote = () => {
    let totalStartupOriginal = 0;
    let totalStartup = 0;
    let totalMonthlyOriginal = 0;
    let totalMonthly = 0;

    kids.forEach((kid, kidIdx) => {
      kid.classSlots.forEach((slot, slotIdx) => {
        if (slot.startDate) {
          const [y, m, d] = slot.startDate.split('-').map(Number);
          const dayOfWeek = new Date(y, m, d).getDay();
          const remaining = countWeekdayFrom(y, m, d, dayOfWeek);
          const totalInMonth = countWeekdayInMonth(y, m, dayOfWeek);

          const baseRate = selectedGym.perClass;
          let currentRate = baseRate;

          if (slot.isSecondClass) currentRate *= 0.90;
          const isSibling = kidIdx > 0 && slotIdx === 0;
          if (isSibling) currentRate *= 0.90;

          totalStartupOriginal += baseRate * remaining;
          totalStartup += currentRate * remaining;
          totalMonthlyOriginal += baseRate * totalInMonth;
          totalMonthly += currentRate * totalInMonth;

          if (kid.annFee && slotIdx === 0) {
            totalStartupOriginal += selectedGym.annFee;
            totalStartup += selectedGym.annFee;
          }
        }
      });
    });

    return {
      startupOriginal: totalStartupOriginal,
      startup: totalStartup,
      monthlyOriginal: totalMonthlyOriginal,
      monthly: totalMonthly,
      savings: (totalStartupOriginal - totalStartup) + (totalMonthlyOriginal - totalMonthly)
    };
  };

  const totals = calculateQuote();

  // Save quote to Supabase
  const saveQuote = async () => {
    const hasAssigned = kids.some(k => k.classSlots.some(s => s.startDate));
    if (!hasAssigned) {
      alert('Drag at least one kid to a start date first.');
      return;
    }

    setSaving(true);
    try {
      const { data, error } = await supabase
        .from('quotes')
        .insert({
          gym_id: selectedGym.id,
          parent_name: familyInfo.parentName,
          parent_email: familyInfo.parentEmail,
          parent_phone: familyInfo.parentPhone,
          family_name: familyInfo.familyName,
          kids: kids,
          month: currentMonth,
          year: currentYear,
          startup_total: totals.startup,
          monthly_total: totals.monthly,
          savings_total: totals.savings,
          notes: familyInfo.notes,
          status: 'draft'
        })
        .select('id, short_code')
        .single();

      if (error) throw error;

      setSavedQuoteId(data.id);
      setSavedShortCode(data.short_code);
      setShowShareModal(true);
    } catch (err: any) {
      alert('Error saving quote: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  // Generate text report
  const generateReport = () => {
    let report = `TUITION QUOTE - ${selectedGym.name}\n`;
    report += `${'═'.repeat(50)}\n\n`;

    if (familyInfo.parentName) {
      report += `Family: ${familyInfo.familyName || familyInfo.parentName}\n`;
      if (familyInfo.parentEmail) report += `Email: ${familyInfo.parentEmail}\n`;
      if (familyInfo.parentPhone) report += `Phone: ${familyInfo.parentPhone}\n`;
      report += `\n`;
    }

    kids.forEach((kid, kidIdx) => {
      kid.classSlots.forEach((slot, slotIdx) => {
        if (slot.startDate) {
          const [y, m, d] = slot.startDate.split('-').map(Number);
          const dateObj = new Date(y, m, d);
          const dayOfWeek = dateObj.getDay();
          const remaining = countWeekdayFrom(y, m, d, dayOfWeek);

          let rate = selectedGym.perClass;
          if (slot.isSecondClass) rate *= 0.90;
          if (kidIdx > 0 && slotIdx === 0) rate *= 0.90;

          report += `${kid.gender === 'girl' ? '👧' : '👦'} ${kid.name}${kid.age ? ` (${kid.age}yo)` : ''}\n`;
          report += `   Program: ${slot.program || 'TBD'}\n`;
          report += `   Start: ${dateObj.toLocaleDateString()} (${dayNames[dayOfWeek]}s)\n`;
          report += `   Prorated: ${remaining} classes × $${rate.toFixed(2)} = $${(remaining * rate).toFixed(2)}\n`;
          if (kid.annFee && slotIdx === 0) {
            report += `   Annual Fee: $${selectedGym.annFee.toFixed(2)}\n`;
          }
          report += `\n`;
        }
      });
    });

    report += `${'═'.repeat(50)}\n`;
    report += `STARTUP TOTAL: $${totals.startup.toFixed(2)}\n`;
    report += `MONTHLY GOING FORWARD: $${totals.monthly.toFixed(2)}\n`;
    if (totals.savings > 0.01) {
      report += `💰 YOU SAVE: $${totals.savings.toFixed(2)}\n`;
    }

    return report;
  };

  const copyReport = () => {
    navigator.clipboard.writeText(generateReport());
    alert('Copied to clipboard!');
  };

  const emailQuote = () => {
    const subject = encodeURIComponent(`Tuition Quote - ${selectedGym.name}`);
    const body = encodeURIComponent(generateReport());
    window.open(`mailto:${familyInfo.parentEmail}?subject=${subject}&body=${body}`);
  };

  // Filter programs by gender
  const getFilteredPrograms = () => {
    return selectedGym.programs.filter((p: string) => {
      if (quickGender === 'girl') return !p.startsWith('Boys ');
      return !p.startsWith('Girls ');
    });
  };

  // Render calendar
  const renderCalendar = () => {
    const firstDay = new Date(currentYear, currentMonth, 1).getDay();
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

    const assignedDates: Record<string, { kid: Kid; slot: ClassSlot; idx: number }[]> = {};
    kids.forEach(kid => {
      kid.classSlots.forEach((slot, idx) => {
        if (slot.startDate) {
          if (!assignedDates[slot.startDate]) assignedDates[slot.startDate] = [];
          assignedDates[slot.startDate].push({ kid, slot, idx });
        }
      });
    });

    const days = [];

    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="calendar-day empty"></div>);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(currentYear, currentMonth, day);
      const dayOfWeek = date.getDay();
      const dayName = dayNames[dayOfWeek];
      const dateKey = `${currentYear}-${currentMonth}-${day}`;
      const assigned = assignedDates[dateKey] || [];
      const remaining = countWeekdayFrom(currentYear, currentMonth, day, dayOfWeek);

      days.push(
        <div 
          key={day}
          className={`calendar-day ${assigned.length > 0 ? 'has-kid' : ''}`}
          onDragOver={(e) => e.preventDefault()}
          onDrop={() => handleDropOnDate(dateKey)}
        >
          <div className="day-number">
            {day} <span className="day-name">{dayName}</span>
          </div>
          {assigned.map(({ kid, slot, idx }) => (
            <div 
              key={`${kid.id}-${idx}`}
              className={`calendar-item ${kid.gender}`}
              draggable
              onDragStart={() => handleDragStart(`${kid.id}-${idx}`)}
              onDragEnd={handleDragEnd}
              onClick={() => openEditKid(kid)}
            >
              <div className="item-name">
                {kid.gender === 'girl' ? '👧' : '👦'} {kid.name}
              </div>
              <div className="item-program">{slot.program || 'No prog'}</div>
              <div className="item-classes">{remaining} cls</div>
            </div>
          ))}
        </div>
      );
    }

    return days;
  };

  // Get unassigned kid slots
  const getUnassignedSlots = () => {
    const unassigned: { kid: Kid; slot: ClassSlot; slotIdx: number; kidIdx: number }[] = [];
    kids.forEach((kid, kidIdx) => {
      kid.classSlots.forEach((slot, slotIdx) => {
        if (!slot.startDate) {
          unassigned.push({ kid, slot, slotIdx, kidIdx });
        }
      });
    });
    return unassigned;
  };

  const unassignedSlots = getUnassignedSlots();

  // ==================== RENDER ====================

  // Welcome screen (no quote started)
  if (!quoteStarted) {
    return (
      <div className="welcome-screen">
        <div className="welcome-content">
          <div className="welcome-logo">🧮</div>
          <h1 className="welcome-title">Tuition Calculator</h1>
          <p className="welcome-subtitle">Quick quotes for families</p>
          
          <div className="gym-picker">
            <label>Select Gym:</label>
            <select 
              value={selectedGym.id}
              onChange={(e) => handleGymChange(e.target.value)}
            >
              {gyms.map(g => (
                <option key={g.id} value={g.id}>{g.name}</option>
              ))}
            </select>
          </div>

          <div className="rate-info">
            <span className="rate-badge">${selectedGym.perClass.toFixed(2)}/class</span>
            <span className="rate-badge">${selectedGym.annFee} annual fee</span>
          </div>

          <button className="start-quote-btn" onClick={startNewQuote}>
            + New Family Quote
          </button>
        </div>
      </div>
    );
  }

  // Main quote builder
  return (
    <div className="main-container">
      {/* TOP BAR */}
      <div className="top-bar">
        <button className="back-btn" onClick={cancelQuote}>← Back</button>
        <select 
          className="gym-select"
          value={selectedGym.id}
          onChange={(e) => handleGymChange(e.target.value)}
        >
          {gyms.map(g => (
            <option key={g.id} value={g.id}>{g.name}</option>
          ))}
        </select>
        <div className="rate-display">
          ${selectedGym.perClass.toFixed(2)}/class • ${selectedGym.annFee} ann fee
        </div>
      </div>

      <div className="content">
        {/* LEFT SIDE */}
        <div className="left-side">
          {/* FAMILY INFO */}
          <div className="card family-section">
            <div className="section-header">
              <span className="section-title">👨‍👩‍👧‍👦 Family Info</span>
            </div>
            <div className="family-form">
              <div className="form-row">
                <input 
                  type="text"
                  className="form-input"
                  placeholder="Parent Name"
                  value={familyInfo.parentName}
                  onChange={(e) => setFamilyInfo({...familyInfo, parentName: e.target.value})}
                />
                <input 
                  type="email"
                  className="form-input"
                  placeholder="Email"
                  value={familyInfo.parentEmail}
                  onChange={(e) => setFamilyInfo({...familyInfo, parentEmail: e.target.value})}
                />
                <input 
                  type="tel"
                  className="form-input"
                  placeholder="Phone"
                  value={familyInfo.parentPhone}
                  onChange={(e) => setFamilyInfo({...familyInfo, parentPhone: e.target.value})}
                />
              </div>
            </div>
          </div>

          {/* QUICK ADD KIDS */}
          <div className="card kids-section">
            <div className="section-header">
              <span className="section-title">👧👦 Kids</span>
              <span className="hint-text">Add kids below, then drag to calendar</span>
            </div>
            
            {/* Quick Add Row */}
            <div className="quick-add-row">
              <div className="gender-toggle">
                <button 
                  className={`gender-btn ${quickGender === 'girl' ? 'selected girl' : ''}`}
                  onClick={() => setQuickGender('girl')}
                >👧</button>
                <button 
                  className={`gender-btn ${quickGender === 'boy' ? 'selected boy' : ''}`}
                  onClick={() => setQuickGender('boy')}
                >👦</button>
              </div>
              <input 
                type="text"
                className="quick-input name"
                placeholder="Name"
                value={quickName}
                onChange={(e) => setQuickName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && quickAddKid()}
              />
              <input 
                type="number"
                className="quick-input age"
                placeholder="Age"
                value={quickAge}
                onChange={(e) => setQuickAge(e.target.value)}
                min="1"
                max="18"
              />
              <select 
                className="quick-input program"
                value={quickProgram}
                onChange={(e) => setQuickProgram(e.target.value)}
              >
                <option value="">Program (optional)</option>
                {getFilteredPrograms().map((p: string) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
              <button className="quick-add-btn" onClick={quickAddKid}>+ Add</button>
            </div>

            {/* Kids List / Workspace */}
            <div 
              className="kids-workspace"
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDropToWorkspace}
            >
              {kids.length === 0 ? (
                <div className="empty-msg">Add kids above to get started</div>
              ) : unassignedSlots.length === 0 ? (
                <div className="empty-msg">All kids scheduled below ↓</div>
              ) : (
                unassignedSlots.map(({ kid, slot, slotIdx, kidIdx }) => {
                  const slotId = `${kid.id}-${slotIdx}`;
                  const isSibling = kidIdx > 0 && slotIdx === 0;

                  return (
                    <div 
                      key={slotId}
                      className={`kid-chip ${kid.gender}`}
                      draggable
                      onDragStart={() => handleDragStart(slotId)}
                      onDragEnd={handleDragEnd}
                      onClick={() => openEditKid(kid)}
                    >
                      <button 
                        className="remove-btn"
                        onClick={(e) => { e.stopPropagation(); removeKid(kid.id); }}
                      >×</button>
                      <div className="chip-main">
                        <span className="chip-icon">{kid.gender === 'girl' ? '👧' : '👦'}</span>
                        <span className="chip-name">{kid.name}</span>
                        {kid.age && <span className="chip-age">{kid.age}yo</span>}
                      </div>
                      <div className="chip-tags">
                        {slot.isSecondClass && <span className="tag discount">-10% 2nd</span>}
                        {isSibling && <span className="tag discount">-10% sibling</span>}
                        <span className={`tag program ${slot.status}`}>
                          {slot.program || 'No program'}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* CALENDAR */}
          <div className="card calendar-section">
            <div className="calendar-header">
              <span className="section-title">📅 Pick Start Date</span>
              <div className="month-nav">
                <button className="month-btn" onClick={prevMonth}>◀</button>
                <span className="month-label">{monthNames[currentMonth]} {currentYear}</span>
                <button className="month-btn" onClick={nextMonthFn}>▶</button>
              </div>
            </div>
            <div className="calendar-grid">
              {dayNames.map(d => (
                <div key={d} className="day-header">{d}</div>
              ))}
              {renderCalendar()}
            </div>
          </div>
        </div>

        {/* RIGHT SIDE */}
        <div className="right-side">
          {/* QUOTE BREAKDOWN */}
          <div className="card quote-section">
            <div className="section-header">
              <span className="section-title">💰 Quote Breakdown</span>
            </div>
            <div className="quote-breakdown">
              {kids.filter(k => k.classSlots.some(s => s.startDate)).length === 0 ? (
                <div className="empty-msg">Drag kids to a start date to see pricing</div>
              ) : (
                kids.map((kid, kidIdx) => 
                  kid.classSlots.map((slot, slotIdx) => {
                    if (!slot.startDate) return null;

                    const [y, m, d] = slot.startDate.split('-').map(Number);
                    const dateObj = new Date(y, m, d);
                    const dayOfWeek = dateObj.getDay();
                    const remaining = countWeekdayFrom(y, m, d, dayOfWeek);
                    const totalInMonth = countWeekdayInMonth(y, m, dayOfWeek);
                    const dateStr = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

                    const baseRate = selectedGym.perClass;
                    let currentRate = baseRate;
                    if (slot.isSecondClass) currentRate *= 0.90;
                    const isSibling = kidIdx > 0 && slotIdx === 0;
                    if (isSibling) currentRate *= 0.90;

                    const discountedProrated = currentRate * remaining;
                    const discountedMonthly = currentRate * totalInMonth;
                    const annFeeAmount = kid.annFee && slotIdx === 0 ? selectedGym.annFee : 0;

                    return (
                      <div key={`${kid.id}-${slotIdx}`} className={`quote-item ${kid.gender}`}>
                        <div className="quote-item-header">
                          <span>{kid.gender === 'girl' ? '👧' : '👦'} {kid.name}</span>
                          {slot.isSecondClass && <span className="badge">2nd class</span>}
                          {isSibling && <span className="badge">Sibling</span>}
                        </div>
                        <div className="quote-item-details">
                          {slot.program || 'No program'} • Start {dateStr} ({dayNames[dayOfWeek]}s)
                        </div>
                        <div className="quote-item-math">
                          <div>{remaining} classes × ${currentRate.toFixed(2)} = <strong>${discountedProrated.toFixed(2)}</strong></div>
                          {annFeeAmount > 0 && <div>Annual fee: ${annFeeAmount.toFixed(2)}</div>}
                          <div className="monthly-note">Monthly: ${discountedMonthly.toFixed(2)}</div>
                        </div>
                      </div>
                    );
                  })
                )
              )}
            </div>
          </div>

          {/* TOTALS */}
          {(totals.startup > 0 || totals.monthly > 0) && (
            <div className="totals-bar">
              <div className="totals-main">
                <div className="total-item">
                  <div className="total-label">Startup (today)</div>
                  <div className="total-amount">${totals.startup.toFixed(2)}</div>
                </div>
                <div className="total-item">
                  <div className="total-label">Monthly</div>
                  <div className="total-amount">${totals.monthly.toFixed(2)}</div>
                </div>
              </div>
              {totals.savings > 0.01 && (
                <div className="savings-banner">💰 Family saves ${totals.savings.toFixed(2)}!</div>
              )}
            </div>
          )}

          {/* ACTIONS */}
          <div className="card actions-section">
            <button className="action-btn copy" onClick={copyReport}>
              📋 Copy Quote
            </button>
            <button className="action-btn email" onClick={emailQuote} disabled={!familyInfo.parentEmail}>
              ✉️ Email Quote
            </button>
            <button className="action-btn save" onClick={saveQuote} disabled={saving}>
              {saving ? '⏳ Saving...' : '💾 Save & Share'}
            </button>
          </div>
        </div>
      </div>

      {/* EDIT KID POPUP */}
      {showKidPopup && editingKid && (
        <div className="popup-overlay" onClick={() => setShowKidPopup(false)}>
          <div className="popup" onClick={(e) => e.stopPropagation()}>
            <div className="popup-header">
              <span className="popup-title">Edit {editingKid.name}</span>
              <div className="gender-btns">
                <button 
                  className={`gender-btn girl ${popupGender === 'girl' ? 'selected' : ''}`}
                  onClick={() => setPopupGender('girl')}
                >👧 Girl</button>
                <button 
                  className={`gender-btn boy ${popupGender === 'boy' ? 'selected' : ''}`}
                  onClick={() => setPopupGender('boy')}
                >👦 Boy</button>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Name</label>
                <input 
                  type="text" 
                  className="form-input"
                  value={popupName}
                  onChange={(e) => setPopupName(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Age</label>
                <input 
                  type="number" 
                  className="form-input"
                  value={popupAge}
                  onChange={(e) => setPopupAge(e.target.value)}
                  min="1" max="18"
                />
              </div>
            </div>

            <div className="classes-control">
              <span className="classes-label">Classes per week</span>
              <div className="classes-btns">
                <button className="classes-btn" onClick={() => adjustClasses(-1)}>−</button>
                <span className="classes-count">{popupClasses}</span>
                <button className="classes-btn" onClick={() => adjustClasses(1)}>+</button>
              </div>
            </div>

            {popupSlots.map((slot, idx) => (
              <div key={idx} className="class-slot">
                <div className="class-slot-header">
                  <span className="class-slot-title">Class {idx + 1}</span>
                  {idx > 0 && <span className="class-slot-discount">-10% off</span>}
                </div>
                <div className="program-chips">
                  {selectedGym.programs.filter((p: string) => {
                    if (popupGender === 'girl') return !p.startsWith('Boys ');
                    return !p.startsWith('Girls ');
                  }).map((p: string) => (
                    <button 
                      key={p}
                      className={`program-chip ${slot.program === p ? 'selected' : ''}`}
                      onClick={() => setSlotProgram(idx, p)}
                    >{p}</button>
                  ))}
                </div>
              </div>
            ))}

            <div className="ann-fee-section">
              <label className="form-label">Annual Fee?</label>
              <div className="ann-fee-btns">
                <button 
                  className={`ann-fee-btn ${popupAnnFee ? 'selected' : ''}`}
                  onClick={() => setPopupAnnFee(true)}
                >Yes (${selectedGym.annFee})</button>
                <button 
                  className={`ann-fee-btn ${!popupAnnFee ? 'selected' : ''}`}
                  onClick={() => setPopupAnnFee(false)}
                >No (returning)</button>
              </div>
            </div>

            <div className="popup-actions">
              <button className="popup-btn delete" onClick={deleteKid}>🗑️ Delete</button>
              <button className="popup-btn cancel" onClick={() => setShowKidPopup(false)}>Cancel</button>
              <button className="popup-btn primary" onClick={confirmKid}>Save</button>
            </div>
          </div>
        </div>
      )}

      {/* SHARE MODAL */}
      {showShareModal && savedShortCode && (
        <div className="popup-overlay" onClick={() => setShowShareModal(false)}>
          <div className="popup share-modal" onClick={(e) => e.stopPropagation()}>
            <div className="popup-header">
              <span className="popup-title">✅ Quote Saved!</span>
            </div>
            <div className="share-content">
              <p>Share this link with the family:</p>
              <div className="share-link">
                <code>{window.location.origin}/quote/{savedShortCode}</code>
                <button onClick={() => {
                  navigator.clipboard.writeText(`${window.location.origin}/quote/${savedShortCode}`);
                  alert('Link copied!');
                }}>📋 Copy</button>
              </div>
              <div className="qr-placeholder">
                <div className="qr-box">QR</div>
                <p>Scan to view quote</p>
              </div>
            </div>
            <div className="popup-actions">
              <button className="popup-btn primary" onClick={() => setShowShareModal(false)}>Done</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
