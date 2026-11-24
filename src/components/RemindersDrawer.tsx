import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useLanguage } from '../lib/LanguageContext';
import { 
  X, 
  Bell, 
  Trash2, 
  Check, 
  CheckSquare, 
  Square, 
  Calendar, 
  ChevronRight, 
  AlertCircle, 
  Info,
  Layers,
  FileText,
  ChevronDown,
  Sparkles,
  ExternalLink
} from 'lucide-react';
import { SystemAlertItem } from '../types';

export interface NotificationItem {
  id: string; // unique item id: `{type}-{id}`
  type: 'task' | 'bill' | 'milestone_reminder';
  propertyId: string;
  propertyName: string;
  phase: 'planning' | 'work' | 'ready';
  title: string;
  description: string;
  date: Date;
  completed: boolean;
  originalId: string;
  milestoneId?: string;
}

export type { SystemAlertItem };

interface RemindersDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  properties: any[];
  onUpdateProperty: (p: any) => void;
  onNavigateToLocation: (item: NotificationItem) => void;
  currencySymbol: string;
  systemAlerts?: SystemAlertItem[];
  onUpdateSystemAlerts?: (alerts: SystemAlertItem[]) => void;
  onNavigateToSystemAlert?: (item: SystemAlertItem) => void;
}

export default function RemindersDrawer({
  isOpen,
  onClose,
  properties,
  onUpdateProperty,
  onNavigateToLocation,
  currencySymbol,
  systemAlerts = [],
  onUpdateSystemAlerts,
  onNavigateToSystemAlert
}: RemindersDrawerProps) {
  const { isRTL, language, theme } = useLanguage();
  const isLight = theme === 'light';

  // Toggle button state for filtering system alerts (ON by default as requested)
  const [showSystemAlerts, setShowSystemAlerts] = useState<boolean>(true);

  // Bulk Mode state
  const [isBulkMode, setIsBulkMode] = useState(false);
  const [selectedForDeletion, setSelectedForDeletion] = useState<string[]>([]);
  
  // Custom Confirmation Dialog states
  const [singleToDelete, setSingleToDelete] = useState<NotificationItem | null>(null);
  const [systemAlertToDelete, setSystemAlertToDelete] = useState<SystemAlertItem | null>(null);
  const [showBulkDeleteConfirm, setShowBulkDeleteConfirm] = useState(false);

  // Property Filter state
  const [selectedPropertyId, setSelectedPropertyId] = useState<string>('all');
  const [isFilterDropdownOpen, setIsFilterDropdownOpen] = useState(false);

  // Parse and build notification list from properties
  const reminders = useMemo(() => {
    const list: NotificationItem[] = [];
    
    properties.forEach((property, pIdx) => {
      // 1. Property general tasks
      if (property.tasks) {
        property.tasks.forEach((task, tIdx) => {
          if (task.reminderDate) {
            list.push({
              id: `task-${property.id || pIdx}-${task.id || tIdx}-${tIdx}`,
              type: 'task',
              propertyId: property.id,
              propertyName: property.name,
              phase: task.phase || (property.status === 'ready' ? 'ready' : property.status === 'work' ? 'work' : 'planning'),
              title: task.name,
              description: task.notes || 'Task reminder.',
              date: new Date(task.reminderDate),
              completed: !!task.completed,
              originalId: task.id
            });
          }
        });
      }

      // 2. Property bills
      if (property.bills) {
        property.bills.forEach((bill, bIdx) => {
          if (bill.reminderDate) {
            list.push({
              id: `bill-${property.id || pIdx}-${bill.id || bIdx}-${bIdx}`,
              type: 'bill',
              propertyId: property.id,
              propertyName: property.name,
              phase: bill.phase || (property.status === 'ready' ? 'ready' : property.status === 'work' ? 'work' : 'planning'),
              title: bill.name,
              description: bill.notes || `Expense of ${currencySymbol}${bill.amount}`,
              date: new Date(bill.reminderDate),
              completed: bill.status === 'Paid',
              originalId: bill.id
            });
          }
        });
      }

      // 3. Milestone reminders
      if (property.milestones) {
        property.milestones.forEach((milestone, mIdx) => {
          if (milestone.reminders) {
            milestone.reminders.forEach((reminder: any, rIdx: number) => {
              list.push({
                id: `milestone-rem-${property.id || pIdx}-${milestone.id || mIdx}-${reminder.id || rIdx}-${rIdx}`,
                type: 'milestone_reminder',
                propertyId: property.id,
                propertyName: property.name,
                phase: milestone.phase || (property.status === 'ready' ? 'ready' : property.status === 'work' ? 'work' : 'planning'),
                title: reminder.name,
                description: reminder.description || 'Milestone reminder.',
                date: new Date(reminder.date),
                completed: !!reminder.completed,
                originalId: reminder.id,
                milestoneId: milestone.id
              });
            });
          }
        });
      }
    });

    return list;
  }, [properties, currencySymbol]);

  const isCompletedOrPassed = (item: NotificationItem) => item.completed;

  // Sort: Uncompleted items sorted by upcoming first (ascending by date), then completed/passed items
  const sortedReminders = useMemo(() => {
    const itemIsChecked = (r: NotificationItem) => r.completed;

    const unchecked = reminders
      .filter(r => !itemIsChecked(r))
      .sort((a, b) => a.date.getTime() - b.date.getTime());
    
    const checked = reminders
      .filter(r => itemIsChecked(r))
      .sort((a, b) => a.date.getTime() - b.date.getTime());

    return [...unchecked, ...checked];
  }, [reminders]);

  // Filtered Reminders based on selectedPropertyId
  const filteredReminders = useMemo(() => {
    if (selectedPropertyId === 'all') {
      return sortedReminders;
    }
    return sortedReminders.filter(item => item.propertyId === selectedPropertyId);
  }, [sortedReminders, selectedPropertyId]);

  // Sorted System Alerts: uncompleted first, then newest first
  const sortedSystemAlerts = useMemo(() => {
    if (!systemAlerts || systemAlerts.length === 0) return [];
    return [...systemAlerts].sort((a, b) => {
      const aDone = !!a.completed;
      const bDone = !!b.completed;
      if (aDone !== bDone) return aDone ? 1 : -1;
      const timeA = new Date(a.date).getTime();
      const timeB = new Date(b.date).getTime();
      return timeB - timeA;
    });
  }, [systemAlerts]);

  // Visible System Alerts based on toggle button
  const visibleSystemAlerts = useMemo(() => {
    if (!showSystemAlerts) return [];
    return sortedSystemAlerts;
  }, [sortedSystemAlerts, showSystemAlerts]);

  // Header pending counts (includes system alerts in badge counter!)
  const pendingRemindersCount = useMemo(() => {
    return sortedReminders.filter(r => !r.completed).length;
  }, [sortedReminders]);

  const pendingSystemAlertsCount = useMemo(() => {
    return (systemAlerts || []).filter(a => !a.completed).length;
  }, [systemAlerts]);

  const totalPendingCount = pendingRemindersCount + pendingSystemAlertsCount;

  // Total all alerts
  const totalAllAlertsCount = (showSystemAlerts ? visibleSystemAlerts.length : 0) + filteredReminders.length;

  // Handle completion toggle for standard reminders
  const handleToggleCompleted = (item: NotificationItem) => {
    const prop = properties.find(p => p.id === item.propertyId);
    if (!prop) return;

    if (item.type === 'task') {
      const updatedTasks = (prop.tasks || []).map(t => {
        if (t.id === item.originalId) {
          return { ...t, completed: !t.completed };
        }
        return t;
      });
      onUpdateProperty({ ...prop, tasks: updatedTasks });
    } else if (item.type === 'bill') {
      const updatedBills = (prop.bills || []).map(b => {
        if (b.id === item.originalId) {
          return { ...b, status: b.status === 'Paid' ? 'Pending' : 'Paid' };
        }
        return b;
      });
      onUpdateProperty({ ...prop, bills: updatedBills });
    } else if (item.type === 'milestone_reminder') {
      const updatedMilestones = (prop.milestones || []).map(m => {
        if (m.id === item.milestoneId) {
          const updatedReminders = (m.reminders || []).map(r => {
            if (r.id === item.originalId) {
              return { ...r, completed: !r.completed };
            }
            return r;
          });
          return { ...m, reminders: updatedReminders };
        }
        return m;
      });
      onUpdateProperty({ ...prop, milestones: updatedMilestones });
    }
  };

  // Handle completion toggle for system alerts
  const handleToggleSystemAlertCompleted = (item: SystemAlertItem) => {
    if (onUpdateSystemAlerts && systemAlerts) {
      const updated = systemAlerts.map(a => 
        a.id === item.id ? { ...a, completed: !a.completed } : a
      );
      onUpdateSystemAlerts(updated);
    }
  };

  // Perform actual deletion of a single reminder from the original source
  const executeSingleDeletion = (item: NotificationItem) => {
    const prop = properties.find(p => p.id === item.propertyId);
    if (!prop) return;

    if (item.type === 'task') {
      const updatedTasks = (prop.tasks || []).map(t => 
        t.id === item.originalId ? { ...t, reminderDate: null } : t
      );
      onUpdateProperty({ ...prop, tasks: updatedTasks });
    } else if (item.type === 'bill') {
      const updatedBills = (prop.bills || []).map(b => 
        b.id === item.originalId ? { ...b, reminderDate: null } : b
      );
      onUpdateProperty({ ...prop, bills: updatedBills });
    } else if (item.type === 'milestone_reminder') {
      const updatedMilestones = (prop.milestones || []).map(m => {
        if (m.id === item.milestoneId) {
          const updatedReminders = (m.reminders || []).filter(r => r.id !== item.originalId);
          return { ...m, reminders: updatedReminders };
        }
        return m;
      });
      onUpdateProperty({ ...prop, milestones: updatedMilestones });
    }

    // Clean up local selection state if it was selected
    setSelectedForDeletion(prev => prev.filter(id => id !== item.id));
    setSingleToDelete(null);
  };

  // Perform deletion of single system alert
  const executeDeleteSystemAlert = (item: SystemAlertItem) => {
    if (onUpdateSystemAlerts && systemAlerts) {
      const updated = systemAlerts.filter(a => a.id !== item.id);
      onUpdateSystemAlerts(updated);
    }
    setSelectedForDeletion(prev => prev.filter(id => id !== item.id));
    setSystemAlertToDelete(null);
  };

  // Bulk deletion logic
  const executeBulkDeletion = () => {
    // 1. Delete selected property items
    const selectedItems = reminders.filter(r => selectedForDeletion.includes(r.id));
    
    const propertyIdToDeletionsMap: Record<string, NotificationItem[]> = {};
    selectedItems.forEach(item => {
      if (!propertyIdToDeletionsMap[item.propertyId]) {
        propertyIdToDeletionsMap[item.propertyId] = [];
      }
      propertyIdToDeletionsMap[item.propertyId].push(item);
    });

    Object.keys(propertyIdToDeletionsMap).forEach(propId => {
      const prop = properties.find(p => p.id === propId);
      if (!prop) return;

      let updatedProp = { ...prop };
      const itemsToDelete = propertyIdToDeletionsMap[propId];

      const taskIdsToDelete = itemsToDelete.filter(i => i.type === 'task').map(i => i.originalId);
      const billIdsToDelete = itemsToDelete.filter(i => i.type === 'bill').map(i => i.originalId);
      const milestoneRemindersToTrash = itemsToDelete.filter(i => i.type === 'milestone_reminder');

      if (taskIdsToDelete.length > 0 && prop.tasks) {
        updatedProp.tasks = prop.tasks.map(t => 
          taskIdsToDelete.includes(t.id) ? { ...t, reminderDate: null } : t
        );
      }

      if (billIdsToDelete.length > 0 && prop.bills) {
        updatedProp.bills = prop.bills.map(b => 
          billIdsToDelete.includes(b.id) ? { ...b, reminderDate: null } : b
        );
      }

      if (milestoneRemindersToTrash.length > 0 && prop.milestones) {
        updatedProp.milestones = prop.milestones.map(m => {
          const relevantTrashes = milestoneRemindersToTrash.filter(t => t.milestoneId === m.id).map(t => t.originalId);
          if (relevantTrashes.length > 0 && m.reminders) {
            return {
              ...m,
              reminders: m.reminders.filter((r: any) => !relevantTrashes.includes(r.id))
            };
          }
          return m;
        });
      }

      onUpdateProperty(updatedProp);
    });

    // 2. Delete selected system alerts
    const selectedSystemIds = selectedForDeletion.filter(id => id.startsWith('sys-'));
    if (selectedSystemIds.length > 0 && onUpdateSystemAlerts && systemAlerts) {
      const updated = systemAlerts.filter(a => !selectedSystemIds.includes(a.id));
      onUpdateSystemAlerts(updated);
    }

    setSelectedForDeletion([]);
    setIsBulkMode(false);
    setShowBulkDeleteConfirm(false);
  };

  // Toggle selection for bulk deletion
  const handleToggleSelectForDeletion = (id: string) => {
    setSelectedForDeletion(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  // Select all or Deselect all for bulk
  const handleToggleSelectAll = () => {
    const allVisibleIds = [
      ...visibleSystemAlerts.map(a => a.id),
      ...filteredReminders.map(r => r.id)
    ];

    if (selectedForDeletion.length === allVisibleIds.length) {
      setSelectedForDeletion([]);
    } else {
      setSelectedForDeletion(allVisibleIds);
    }
  };

  const hasAnyItems = (systemAlerts && systemAlerts.length > 0) || reminders.length > 0;
  const hasVisibleItems = visibleSystemAlerts.length > 0 || filteredReminders.length > 0;

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <div key="reminders-drawer-root">
            {/* Backdrop Overlay */}
            <motion.div
              key="reminders-drawer-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
              className="fixed inset-0 bg-black z-[990] cursor-pointer"
            />

            {/* Side Drawer */}
            <motion.div
              key="reminders-drawer-panel"
              initial={{ x: isRTL ? '-100%' : '100%' }}
              animate={{ x: 0 }}
              exit={{ x: isRTL ? '-100%' : '100%' }}
              transition={{ type: 'spring', damping: 26, stiffness: 220 }}
              className={`fixed top-0 ${isRTL ? 'left-0 border-r' : 'right-0 border-l'} bottom-0 h-full w-[460px] max-w-full ${
                isLight ? 'bg-[#f8faf9] border-[#d1dbd2]' : 'bg-[#0c120d] border-[#1d2620]'
              } shadow-[0_0_50px_rgba(0,0,0,0.8)] z-[1000] flex flex-col overflow-hidden reminders-drawer font-sans`}
              style={{ direction: isRTL ? 'rtl' : 'ltr' }}
            >
              {/* Drawer Header */}
              <div className={`p-6 border-b ${
                isLight ? 'bg-white border-[#d1dbd2]' : 'bg-[#0e1410] border-[#1d2620]'
              } flex items-center justify-between`}>
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl ${
                    isLight ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' : 'bg-[#2ecc71]/10 text-[#2ecc71] border border-[#2ecc71]/20'
                  } flex items-center justify-center`}>
                    <Bell size={20} />
                  </div>
                  <div>
                    <h2 className={`text-lg font-black ${isLight ? 'text-slate-900' : 'text-white'} tracking-tight flex items-center gap-2`}>
                      {language === 'he' ? 'תזכורות והתראות' : 'Reminders & Alerts'}
                      <span className={`text-[11px] font-black px-2.5 py-0.5 rounded-full border ${
                        isLight 
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-300' 
                          : 'bg-[#2ece72]/15 text-[#2ece72] border-[#2ece72]/20'
                      }`}>
                        {totalPendingCount} {language === 'he' ? 'ממתין' : 'Pending'}
                      </span>
                    </h2>
                    <p className={`text-xs font-semibold mt-0.5 ${isLight ? 'text-slate-500' : 'text-[#869486]'}`}>
                      {language === 'he' ? 'סקירת התראות נכסים והודעות מערכת' : 'Property reminders & system alerts'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className={`p-2 rounded-xl active:scale-95 transition-all ${
                    isLight ? 'text-slate-500 hover:text-slate-900 hover:bg-slate-100' : 'text-[#869486] hover:text-white hover:bg-white/5'
                  }`}
                  aria-label="Close Drawer"
                >
                  <X size={20} strokeWidth={2.5} />
                </button>
              </div>

              {/* Action Toolbar & Toggle Bar */}
              {hasAnyItems && (
                <div className={`px-6 py-3 border-b flex items-center justify-between text-xs font-black uppercase tracking-wider ${
                  isLight ? 'bg-slate-50 border-[#d1dbd2]' : 'bg-[#121914] border-[#1d2620]'
                }`}>
                  <div className="flex items-center gap-3">
                    {isBulkMode ? (
                      <button
                        onClick={handleToggleSelectAll}
                        className="text-[#2ece72] hover:text-[#27ae60] flex items-center gap-1.5 active:scale-95 transition-all"
                      >
                        {selectedForDeletion.length === (visibleSystemAlerts.length + filteredReminders.length)
                          ? (language === 'he' ? 'בטל בחירת הכל' : 'Deselect All') 
                          : (language === 'he' ? 'בחר הכל' : 'Select All')}
                      </button>
                    ) : (
                      <span className={`font-semibold font-mono ${isLight ? 'text-slate-500' : 'text-[#869486]'}`}>
                        {language === 'he' 
                          ? `סה״כ ${totalAllAlertsCount} התראות` 
                          : `${totalAllAlertsCount} Alerts Total`}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {isBulkMode ? (
                      <>
                        <button
                          onClick={() => {
                            if (selectedForDeletion.length > 0) {
                              setShowBulkDeleteConfirm(true);
                            }
                          }}
                          disabled={selectedForDeletion.length === 0}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition-all ${
                            selectedForDeletion.length > 0
                              ? 'bg-red-500/10 text-red-400 border-red-500/20 hover:bg-red-500/20'
                              : 'text-gray-600 border-gray-800 cursor-not-allowed opacity-40'
                          }`}
                        >
                          <Trash2 size={13} />
                          {language === 'he' ? 'מחק' : 'Delete'} ({selectedForDeletion.length})
                        </button>
                        <button
                          onClick={() => {
                            setIsBulkMode(false);
                            setSelectedForDeletion([]);
                          }}
                          className={`px-2 py-1.5 border border-transparent rounded-lg ${
                            isLight ? 'text-slate-500 hover:text-slate-900 hover:border-slate-200' : 'text-[#869486] hover:text-white hover:border-[#1d2620]'
                          }`}
                        >
                          {language === 'he' ? 'ביטול' : 'Cancel'}
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => setIsBulkMode(true)}
                        className={`px-3 py-1.5 border rounded-lg active:scale-95 transition-all ${
                          isLight 
                            ? 'text-slate-600 hover:text-emerald-700 hover:bg-white border-slate-200' 
                            : 'text-[#869486] hover:text-[#2ece72] hover:bg-white/5 border-[#1d2620] hover:border-[#2ece72]/20'
                        }`}
                      >
                        {language === 'he' ? 'ניהול מרוכז' : 'Bulk Manage'}
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* System Alerts Toggle & Property Filter Bar */}
              {hasAnyItems && (
                <div className={`px-6 py-2.5 border-b flex items-center justify-between gap-3 text-xs ${
                  isLight ? 'bg-white border-[#d1dbd2]' : 'bg-[#0e1410] border-[#1d2620]'
                }`}>
                  {/* System Alerts Toggle Button (ON by default) */}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowSystemAlerts(!showSystemAlerts)}
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border transition-all select-none cursor-pointer active:scale-95 ${
                        showSystemAlerts
                          ? isLight
                            ? 'bg-sky-50 text-sky-800 border-sky-300 shadow-sm'
                            : 'bg-sky-500/15 text-sky-300 border-sky-500/30'
                          : isLight
                            ? 'bg-slate-100 text-slate-400 border-slate-200'
                            : 'bg-[#121914] text-[#6b7c6d] border-[#1d2620]'
                      }`}
                      title={language === 'he' ? 'הצג או הסתר התראות מערכת' : 'Toggle System Alerts Visibility'}
                    >
                      <Sparkles size={13} className={showSystemAlerts ? 'text-sky-400' : 'text-gray-400'} />
                      <span className="font-bold text-[11px] whitespace-nowrap">
                        {language === 'he' ? 'התראות מערכת' : 'System Alerts'}
                      </span>
                      {systemAlerts && systemAlerts.length > 0 && (
                        <span className={`text-[9.5px] px-1.5 py-0.5 rounded-full font-mono font-black ${
                          showSystemAlerts 
                            ? isLight ? 'bg-sky-200 text-sky-900' : 'bg-sky-500/25 text-sky-200' 
                            : 'bg-gray-700/40 text-gray-400'
                        }`}>
                          {systemAlerts.length}
                        </span>
                      )}
                      {/* Visual Switch Indicator */}
                      <span className={`inline-block w-2 h-2 rounded-full transition-all ${
                        showSystemAlerts 
                          ? 'bg-sky-400 shadow-[0_0_8px_#38bdf8]' 
                          : 'bg-gray-500'
                      }`} />
                    </button>
                  </div>
                  
                  {/* Custom Property Filter Dropdown */}
                  {sortedReminders.length > 0 && (
                    <div className="relative w-[180px]">
                      <button
                        type="button"
                        onClick={() => setIsFilterDropdownOpen(!isFilterDropdownOpen)}
                        className={`w-full flex items-center justify-between border rounded-xl py-1.5 px-2.5 text-xs font-bold transition-all cursor-pointer focus:outline-none ${
                          isLight 
                            ? 'bg-slate-50 border-slate-200 text-slate-800 hover:border-emerald-400' 
                            : 'bg-[#121914] border-[#1d2620] text-[#dce5da] hover:border-[#2ece72]/30 hover:bg-[#151f17]'
                        }`}
                      >
                        <span className="truncate">
                          {selectedPropertyId === 'all' 
                            ? (language === 'he' ? 'כל הנכסים' : 'All Properties') 
                            : properties.find(p => p.id === selectedPropertyId)?.name || (language === 'he' ? 'בחר נכס' : 'Select Property')}
                        </span>
                        <ChevronDown 
                          size={13} 
                          className={`transition-transform duration-200 ${
                            isFilterDropdownOpen ? "rotate-180 text-[#2ece72]" : isLight ? "text-slate-400" : "text-[#869486]"
                          }`} 
                        />
                      </button>

                      {isFilterDropdownOpen && (
                        <>
                          <div 
                            className="fixed inset-0 z-40" 
                            onClick={() => setIsFilterDropdownOpen(false)} 
                          />
                          <div className={`absolute right-0 z-50 mt-1 w-full border rounded-xl shadow-2xl py-1 overflow-hidden animate-in fade-in duration-100 max-h-60 overflow-y-auto no-scrollbar ${
                            isLight ? 'bg-white border-slate-200' : 'bg-[#111812] border-[#1d2620]'
                          }`}>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedPropertyId('all');
                                setIsFilterDropdownOpen(false);
                              }}
                              className={`w-full text-left px-3 py-2 text-xs font-bold flex items-center justify-between transition-colors ${
                                selectedPropertyId === 'all' 
                                  ? "bg-[#2ece72]/10 text-[#2ece72]" 
                                  : isLight ? "text-slate-700 hover:bg-slate-100" : "text-[#dce5da] hover:bg-white/5 hover:text-white"
                              }`}
                            >
                              <span className="truncate">{language === 'he' ? 'כל הנכסים' : 'All Properties'}</span>
                              {selectedPropertyId === 'all' && <Check size={12} className="text-[#2ece72] shrink-0 ml-2" />}
                            </button>
                            
                            {properties.map((prop, idx) => {
                              const isSelected = prop.id === selectedPropertyId;
                              const count = sortedReminders.filter(r => r.propertyId === prop.id && !r.completed).length;
                              
                              return (
                                <button
                                  key={`remprop-${prop.id}-${idx}`}
                                  type="button"
                                  onClick={() => {
                                    setSelectedPropertyId(prop.id);
                                    setIsFilterDropdownOpen(false);
                                  }}
                                  className={`w-full text-left px-3 py-2 text-xs font-bold flex items-center justify-between transition-colors ${
                                    isSelected 
                                      ? "bg-[#2ece72]/10 text-[#2ece72]" 
                                      : isLight ? "text-slate-700 hover:bg-slate-100" : "text-[#dce5da] hover:bg-white/5 hover:text-white"
                                  }`}
                                >
                                  <span className="truncate flex-1 pr-2 text-left">{prop.name}</span>
                                  <div className="flex items-center gap-1.5 shrink-0">
                                    {count > 0 && (
                                      <span className="text-[9px] bg-[#2ece72]/10 text-[#2ece72] px-1.5 py-0.5 rounded-full font-black">
                                        {count}
                                      </span>
                                    )}
                                    {isSelected && <Check size={12} className="text-[#2ece72] ml-1" />}
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Reminders & Alerts Scrollable Area */}
              <div className={`flex-1 overflow-y-auto p-6 space-y-4 no-scrollbar ${
                isLight ? 'bg-[#f4f6f5]' : 'bg-[#0a0f0b]'
              }`}>
                {!hasAnyItems ? (
                  <div className="h-full flex flex-col items-center justify-center text-center space-y-5 py-20 px-4">
                    <div className={`w-20 h-20 border rounded-3xl flex items-center justify-center ${
                      isLight ? 'bg-white border-slate-200 text-slate-400' : 'bg-[#121914] border-[#1d2620] text-[#869486]'
                    }`}>
                      <Bell size={36} strokeWidth={1} />
                    </div>
                    <div>
                      <h4 className={`font-extrabold text-base ${isLight ? 'text-slate-900' : 'text-white'}`}>
                        {language === 'he' ? 'הכל נקי!' : 'All Clear!'}
                      </h4>
                      <p className={`text-xs font-semibold leading-relaxed mt-1 max-w-xs ${isLight ? 'text-slate-500' : 'text-[#869486]'}`}>
                        {language === 'he' 
                          ? 'אין לך התראות תזכורת או הודעות מערכת קרובות.' 
                          : 'You have no upcoming reminder alerts or system notifications.'}
                      </p>
                    </div>
                  </div>
                ) : !hasVisibleItems ? (
                  <div className="h-full flex flex-col items-center justify-center text-center space-y-5 py-20 px-4">
                    <div className={`w-20 h-20 border rounded-3xl flex items-center justify-center ${
                      isLight ? 'bg-white border-slate-200 text-slate-400' : 'bg-[#121914] border-[#1d2620] text-[#869486]'
                    }`}>
                      <AlertCircle size={36} strokeWidth={1} />
                    </div>
                    <div>
                      <h4 className={`font-extrabold text-base ${isLight ? 'text-slate-900' : 'text-white'}`}>
                        {language === 'he' ? 'לא נמצאו התראות פעילות' : 'No Alerts Visible'}
                      </h4>
                      <p className={`text-xs font-semibold leading-relaxed mt-1 max-w-xs ${isLight ? 'text-slate-500' : 'text-[#869486]'}`}>
                        {language === 'he' 
                          ? 'ההתראות מוסתרות כרגע לפי הסינון שנבחר. הפעל את מתג התראות המערכת או אפס את סינון הנכס.' 
                          : 'Alerts are filtered or hidden. Toggle System Alerts ON or reset the property filter to see notifications.'}
                      </p>
                      <div className="flex gap-2 justify-center mt-4">
                        {!showSystemAlerts && (
                          <button
                            onClick={() => setShowSystemAlerts(true)}
                            className="px-3.5 py-2 bg-sky-500/10 text-sky-500 hover:bg-sky-500/20 border border-sky-500/25 rounded-xl text-xs font-bold transition-all active:scale-95 cursor-pointer"
                          >
                            {language === 'he' ? 'הצג התראות מערכת' : 'Show System Alerts'}
                          </button>
                        )}
                        {selectedPropertyId !== 'all' && (
                          <button
                            onClick={() => setSelectedPropertyId('all')}
                            className="px-3.5 py-2 bg-[#2ece72]/10 text-[#2ece72] hover:bg-[#2ece72]/20 border border-[#2ece72]/20 rounded-xl text-xs font-bold transition-all active:scale-95 cursor-pointer"
                          >
                            {language === 'he' ? 'איפוס סינון' : 'Reset Filter'}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-5 relative">
                    {/* ========================================================================= */}
                    {/* 1. SYSTEM ALERTS GROUP (Sorted and displayed at the TOP of the list)     */}
                    {/* ========================================================================= */}
                    {visibleSystemAlerts.length > 0 && (
                      <div className="space-y-3">
                        {/* Group Header */}
                        <div className="flex items-center justify-between px-1">
                          <div className="flex items-center gap-2">
                            <div className={`w-6 h-6 rounded-lg flex items-center justify-center ${
                              isLight 
                                ? 'bg-sky-100 text-sky-700 border border-sky-300' 
                                : 'bg-sky-500/15 text-sky-400 border border-sky-500/30'
                            }`}>
                              <Sparkles size={13} />
                            </div>
                            <h3 className={`text-xs font-black tracking-wider uppercase flex items-center gap-2 ${
                              isLight ? 'text-sky-900' : 'text-sky-300'
                            }`}>
                              {language === 'he' ? 'התראות מערכת' : 'System Alerts'}
                              <span className={`text-[9.5px] font-mono font-black px-2 py-0.5 rounded-full border ${
                                isLight 
                                  ? 'bg-sky-100 text-sky-800 border-sky-200' 
                                  : 'bg-sky-500/20 text-sky-200 border-sky-500/30'
                              }`}>
                                {visibleSystemAlerts.length}
                              </span>
                            </h3>
                          </div>
                          <span className={`text-[10px] font-semibold ${isLight ? 'text-sky-700' : 'text-sky-400/80'}`}>
                            {language === 'he' ? 'תכונות ועדכוני פלטפורמה' : 'Features & Updates'}
                          </span>
                        </div>

                        {/* System Alert Cards */}
                        <AnimatePresence initial={false}>
                          {visibleSystemAlerts.map((item, idx) => {
                            const formattedDate = new Date(item.date).toLocaleString(language === 'he' ? 'he-IL' : [], {
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            });

                            const isSelectedInBulk = selectedForDeletion.includes(item.id);
                            const isDone = !!item.completed;

                            return (
                              <motion.div
                                layout
                                key={`sys-alert-${item.id}-${idx}`}
                                initial={{ opacity: 0, y: 15 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                transition={{ type: 'spring', damping: 25, stiffness: 220 }}
                                className={`group border rounded-2xl p-4 flex gap-3.5 items-start transition-all relative overflow-hidden ${
                                  isLight
                                    ? isDone
                                      ? 'bg-sky-50/40 border-sky-200/50 opacity-65 text-slate-700'
                                      : 'bg-gradient-to-br from-[#f0f9ff] via-[#e6f4fe] to-[#eff6ff] border-sky-300 hover:border-sky-500 shadow-sm text-slate-900'
                                    : isDone
                                      ? 'bg-[#091219]/50 border-[#142838]/50 opacity-60 text-slate-300'
                                      : 'bg-gradient-to-br from-[#0c1824] via-[#0e1d2c] to-[#0a141e] border-[#1f3a52] hover:border-sky-400/60 hover:bg-[#0f2133] shadow-[0_4px_24px_rgba(0,0,0,0.35)] text-slate-100'
                                }`}
                              >
                                {/* Checkbox for Bulk Deletion OR Completion Toggle */}
                                {isBulkMode ? (
                                  <button
                                    onClick={() => handleToggleSelectForDeletion(item.id)}
                                    className="mt-1 flex-shrink-0 text-left"
                                  >
                                    {isSelectedInBulk ? (
                                      <div className="w-5 h-5 rounded-[6px] bg-red-500 text-black flex items-center justify-center border border-red-500">
                                        <Check size={14} strokeWidth={3} />
                                      </div>
                                    ) : (
                                      <div className={`w-5 h-5 rounded-[6px] border-2 transition-colors ${
                                        isLight ? 'border-slate-300 hover:border-sky-500' : 'border-[#1f3a52] hover:border-sky-400'
                                      }`} />
                                    )}
                                  </button>
                                ) : (
                                  <button
                                    onClick={() => handleToggleSystemAlertCompleted(item)}
                                    className="mt-1 flex-shrink-0 text-left cursor-pointer"
                                    title={isDone ? (language === 'he' ? 'סמן כלא נקרא' : 'Mark as unread') : (language === 'he' ? 'סמן כנקרא' : 'Mark as read')}
                                  >
                                    {isDone ? (
                                      <div className="w-5 h-5 rounded-[6px] bg-sky-500 text-black flex items-center justify-center border border-sky-500 shadow-sm active:scale-90 transition-all">
                                        <Check size={14} strokeWidth={3} />
                                      </div>
                                    ) : (
                                      <div className={`w-5 h-5 rounded-[6px] border-2 transition-all active:scale-90 ${
                                        isLight 
                                          ? 'border-sky-400 hover:bg-sky-100' 
                                          : 'border-sky-500/50 hover:border-sky-400 hover:bg-sky-500/10'
                                      }`} />
                                    )}
                                  </button>
                                )}

                                {/* Content Block with Navigation */}
                                <div 
                                  onClick={() => {
                                    if (!isBulkMode) {
                                      if (onNavigateToSystemAlert) {
                                        onNavigateToSystemAlert(item);
                                      } else {
                                        onClose();
                                      }
                                    }
                                  }}
                                  className={`flex-1 min-w-0 cursor-pointer ${isRTL ? 'pl-8 pr-1' : 'pr-8 pl-1'}`}
                                >
                                  {/* Badges & Category Header */}
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <span className={`text-[8.5px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider ${
                                      isLight 
                                        ? 'bg-sky-200 text-sky-900 border border-sky-300' 
                                        : 'bg-sky-500/20 text-sky-300 border border-sky-500/30'
                                    }`}>
                                      {language === 'he' ? 'התראת מערכת' : 'SYSTEM ALERT'}
                                    </span>
                                    {item.category && (
                                      <span className={`text-[8.5px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider ${
                                        isLight ? 'bg-slate-200 text-slate-700' : 'bg-white/5 text-slate-300'
                                      }`}>
                                        {item.category}
                                      </span>
                                    )}
                                  </div>

                                  {/* Title */}
                                  <h5 className={`font-extrabold text-sm leading-snug mt-1.5 ${
                                    isDone 
                                      ? 'line-through text-gray-500' 
                                      : isLight ? 'text-slate-900' : 'text-white'
                                  }`}>
                                    {item.title}
                                  </h5>

                                  {/* Description */}
                                  <p className={`text-xs leading-relaxed mt-1 font-medium ${
                                    isDone 
                                      ? 'line-through text-gray-400' 
                                      : isLight ? 'text-slate-600' : 'text-slate-300'
                                  }`}>
                                    {item.description}
                                  </p>

                                  {/* Interactive Action Target & Timestamp */}
                                  <div className={`mt-3 flex items-center justify-between pt-2 border-t flex-wrap gap-2 ${
                                    isLight ? 'border-sky-200' : 'border-sky-500/15'
                                  }`}>
                                    <span className={`text-[10px] font-bold flex items-center gap-1 ${
                                      isLight ? 'text-sky-700 hover:text-sky-900' : 'text-sky-300 hover:text-white'
                                    }`}>
                                      {item.target === 'gmail-integration' || item.target?.includes('gmail')
                                        ? (language === 'he' ? 'פתח הגדרות Gmail' : 'Open Gmail Integration')
                                        : (language === 'he' ? 'מעבר לתכונה' : 'Explore Feature')}
                                      <ChevronRight size={13} className={isRTL ? "rotate-180" : ""} />
                                    </span>

                                    <div className={`flex items-center gap-1.5 text-[10px] font-semibold ${
                                      isLight ? 'text-slate-500' : 'text-slate-400'
                                    }`}>
                                      <Calendar size={12} className="text-sky-400" />
                                      <span className="font-mono text-[10px]">{formattedDate}</span>
                                    </div>
                                  </div>
                                </div>

                                {/* PropertyGenius App Icon on Top Corner of the Card (as requested) */}
                                <div 
                                  className={`absolute top-3.5 ${isRTL ? 'left-3.5' : 'right-3.5'} flex items-center gap-1.5 z-10 pointer-events-none`}
                                  title="PropertyGenius"
                                >
                                  <div className={`p-1 rounded-lg border shadow-sm ${
                                    isLight 
                                      ? 'bg-white/90 border-sky-300' 
                                      : 'bg-[#0e1d2c]/90 border-sky-500/30'
                                  }`}>
                                    <img 
                                      src="/favicon-propertygenius.png" 
                                      alt="PropertyGenius" 
                                      className="w-5 h-5 object-contain rounded"
                                    />
                                  </div>
                                </div>

                                {/* Single Delete Trigger */}
                                {!isBulkMode && (
                                  <button
                                    onClick={() => setSystemAlertToDelete(item)}
                                    className={`absolute bottom-3.5 ${isRTL ? 'left-3.5' : 'right-3.5'} p-1.5 rounded-lg active:scale-95 transition-all opacity-0 group-hover:opacity-100 cursor-pointer ${
                                      isLight 
                                        ? 'text-slate-400 hover:text-red-600 hover:bg-red-50' 
                                        : 'text-slate-500 hover:text-red-400 hover:bg-red-500/10'
                                    }`}
                                    title={language === 'he' ? 'מחק התראת מערכת' : 'Delete system alert'}
                                  >
                                    <Trash2 size={15} />
                                  </button>
                                )}
                              </motion.div>
                            );
                          })}
                        </AnimatePresence>
                      </div>
                    )}

                    {/* ========================================================================= */}
                    {/* 2. PROPERTY REMINDERS GROUP (Tasks, Bills, Milestones)                     */}
                    {/* ========================================================================= */}
                    {filteredReminders.length > 0 && (
                      <div className="space-y-3">
                        {/* Group Header (if system alerts are also present, show clear separator) */}
                        {visibleSystemAlerts.length > 0 && (
                          <div className={`flex items-center justify-between px-1 pt-3 pb-1 border-t ${
                            isLight ? 'border-slate-200' : 'border-[#1d2620]'
                          }`}>
                            <div className="flex items-center gap-2">
                              <div className={`w-6 h-6 rounded-lg flex items-center justify-center ${
                                isLight ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' : 'bg-[#2ece72]/15 text-[#2ece72] border border-[#2ece72]/30'
                              }`}>
                                <Bell size={13} />
                              </div>
                              <h3 className={`text-xs font-black tracking-wider uppercase flex items-center gap-2 ${
                                isLight ? 'text-slate-800' : 'text-[#dce5da]'
                              }`}>
                                {language === 'he' ? 'תזכורות נכסים' : 'Property Reminders'}
                                <span className={`text-[9.5px] font-mono font-black px-2 py-0.5 rounded-full border ${
                                  isLight ? 'bg-emerald-100 text-emerald-800 border-emerald-200' : 'bg-[#2ece72]/15 text-[#2ece72] border-[#2ece72]/20'
                                }`}>
                                  {filteredReminders.length}
                                </span>
                              </h3>
                            </div>
                          </div>
                        )}

                        <AnimatePresence initial={false}>
                          {filteredReminders.map((item, idx) => {
                            const formattedDate = item.date.toLocaleString(language === 'he' ? 'he-IL' : [], {
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            });

                            const isSelectedInBulk = selectedForDeletion.includes(item.id);
                            const isDone = isCompletedOrPassed(item);

                            return (
                              <motion.div
                                layout
                                key={`rem-item-${item.id}-${idx}`}
                                initial={{ opacity: 0, y: 15 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                transition={{ type: 'spring', damping: 25, stiffness: 220 }}
                                className={`group border rounded-2xl p-4 flex gap-4 items-start transition-all relative overflow-hidden ${
                                  isLight
                                    ? isDone
                                      ? 'bg-white/40 border-slate-200 opacity-65 text-slate-500'
                                      : 'bg-white border-slate-200 hover:border-emerald-400 hover:shadow-sm text-slate-900'
                                    : isDone
                                      ? 'bg-[#0f140f]/40 border-[#1a211b]/30 opacity-65 text-[#869486]'
                                      : 'bg-[#121a14] border-[#1d2620] hover:border-[#2ece72]/30 hover:bg-[#151f17]/90 text-[#dce5da]'
                                }`}
                              >
                                {/* Checkbox for Bulk Deletion OR Completion Toggle */}
                                {isBulkMode ? (
                                  <button
                                    onClick={() => handleToggleSelectForDeletion(item.id)}
                                    className="mt-1 flex-shrink-0 text-left cursor-pointer"
                                  >
                                    {isSelectedInBulk ? (
                                      <div className="w-5 h-5 rounded-[6px] bg-red-500 text-black flex items-center justify-center border border-red-500">
                                        <Check size={14} strokeWidth={3} />
                                      </div>
                                    ) : (
                                      <div className={`w-5 h-5 rounded-[6px] border-2 transition-colors ${
                                        isLight ? 'border-slate-300 hover:border-emerald-500' : 'border-[#1d2620] hover:border-[#2ece72]'
                                      }`} />
                                    )}
                                  </button>
                                ) : (
                                  <button
                                    onClick={() => handleToggleCompleted(item)}
                                    className="mt-1 flex-shrink-0 text-left cursor-pointer"
                                  >
                                    {isDone ? (
                                      <div className="w-5 h-5 rounded-[6px] bg-[#2ece72] text-[#0e1410] flex items-center justify-center border border-[#2ece72] shadow-sm active:scale-90 transition-all">
                                        <Check size={14} strokeWidth={3} />
                                      </div>
                                    ) : (
                                      <div className={`w-5 h-5 rounded-[6px] border-2 transition-all active:scale-90 ${
                                        isLight ? 'border-slate-300 hover:border-emerald-500 hover:bg-emerald-50' : 'border-[#3d4a3e] hover:border-[#2ece72] hover:bg-[#2ece72]/5'
                                      }`} />
                                    )}
                                  </button>
                                )}

                                {/* Content Block */}
                                <div 
                                  onClick={() => {
                                    if (!isBulkMode) {
                                      onNavigateToLocation(item);
                                    }
                                  }}
                                  className="flex-1 min-w-0 cursor-pointer"
                                >
                                  <div className="flex items-center gap-1.5">
                                    <span className={`text-[9px] font-black tracking-wider uppercase truncate max-w-[130px] ${
                                      isLight ? 'text-slate-600' : 'text-[#c3cfc4]'
                                    }`}>
                                      {item.propertyName}
                                    </span>
                                    <span className="text-[10px] text-gray-500">•</span>
                                    <span className={`text-[8.5px] font-bold px-1.5 py-0.5 rounded uppercase tracking-widest ${
                                      item.phase === 'ready' 
                                        ? 'bg-[#2ece72]/10 text-[#2ece72]' 
                                        : item.phase === 'work' 
                                        ? 'bg-[#ffb961]/10 text-[#ffb961]' 
                                        : 'bg-[#3498db]/10 text-[#3498db]'
                                    }`}>
                                      {item.phase === 'ready' 
                                        ? (language === 'he' ? 'מוכנים' : 'ready') 
                                        : item.phase === 'work' 
                                        ? (language === 'he' ? 'עבודה' : 'work') 
                                        : (language === 'he' ? 'תכנון' : 'planning')}
                                    </span>
                                  </div>

                                  <h5 className={`font-extrabold text-sm leading-snug mt-1.5 truncate ${
                                    isDone 
                                      ? 'line-through text-gray-400' 
                                      : isLight ? 'text-slate-900 group-hover:text-emerald-700' : 'text-[#dce5da] group-hover:text-white'
                                  }`}>
                                    {item.title}
                                  </h5>

                                  <p className={`text-xs leading-relaxed mt-1 line-clamp-1 font-semibold ${
                                    isDone 
                                      ? 'line-through text-gray-400' 
                                      : isLight ? 'text-slate-500' : 'text-[#869486]'
                                  }`}>
                                    {item.description}
                                  </p>

                                  <div className={`flex items-center gap-2 mt-3 text-[10px] font-semibold ${
                                    isLight ? 'text-slate-500' : 'text-[#869486]'
                                  }`}>
                                    <Calendar size={13} className="text-[#2ece72]" />
                                    <span className="font-mono text-[10.5px]">{formattedDate}</span>
                                  </div>
                                </div>

                                {/* Right Actions: Delete Trigger */}
                                {!isBulkMode && (
                                  <button
                                    onClick={() => setSingleToDelete(item)}
                                    className={`p-1.5 rounded-lg active:scale-95 transition-all opacity-0 group-hover:opacity-100 flex-shrink-0 self-start cursor-pointer ${
                                      isLight ? 'text-slate-400 hover:text-red-500 hover:bg-red-50' : 'text-gray-600 hover:text-red-400 hover:bg-red-500/10'
                                    }`}
                                    title={language === 'he' ? 'מחק תזכורת' : 'Delete reminder'}
                                  >
                                    <Trash2 size={16} />
                                  </button>
                                )}
                              </motion.div>
                            );
                          })}
                        </AnimatePresence>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 1. Custom Single Selection Deletion Confirmation Modal (Property Reminders) */}
      <AnimatePresence>
        {singleToDelete && (
          <div key="single-delete-modal-portal" className="fixed inset-0 z-[10100] flex items-center justify-center p-4">
            <motion.div
              key="single-delete-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => setSingleToDelete(null)}
              className="absolute inset-0 bg-black"
            />
            
            <motion.div
              key="single-delete-card"
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className={`rounded-[2rem] p-8 max-w-sm w-full relative z-10 shadow-[0_25px_60px_rgba(0,0,0,0.9)] space-y-6 text-center font-sans border ${
                isLight ? 'bg-white border-slate-200' : 'bg-[#0e1410] border-[#1d2620]'
              }`}
            >
              <div className="w-16 h-16 bg-red-500/10 border border-red-500/25 rounded-2xl flex items-center justify-center text-red-500 mx-auto">
                <Trash2 size={28} />
              </div>

              <div className="space-y-2">
                <h3 className={`text-xl font-bold tracking-tight ${isLight ? 'text-slate-900' : 'text-white'}`}>
                  {language === 'he' ? 'למחוק התראה?' : 'Delete Alert?'}
                </h3>
                <p className={`text-xs font-semibold leading-relaxed max-w-[280px] mx-auto ${
                  isLight ? 'text-slate-500' : 'text-[#869486]'
                }`}>
                  {language === 'he' ? (
                    <>האם אתה בטוח שברצונך למחוק תזכורת זו? פעולה זו תסיר אותה לחלוטין מרישומי <span className="text-[#2ece72] font-semibold">{singleToDelete.propertyName}</span>.</>
                  ) : (
                    <>Are you sure you want to delete this reminder? This will completely remove it from <span className="text-[#2ece72] font-semibold">{singleToDelete.propertyName}</span>'s records.</>
                  )}
                </p>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setSingleToDelete(null)}
                  className={`flex-1 border font-extrabold py-4 rounded-xl active:scale-95 transition-all text-xs uppercase tracking-widest cursor-pointer ${
                    isLight 
                      ? 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-700' 
                      : 'bg-[#121914] hover:bg-[#1b251e] border-[#1d2620] text-[#869486] hover:text-white'
                  }`}
                >
                  {language === 'he' ? 'ביטול' : 'Cancel'}
                </button>
                <button
                  onClick={() => executeSingleDeletion(singleToDelete)}
                  className="flex-1 bg-red-500 hover:bg-red-600 text-black font-extrabold py-4 rounded-xl active:scale-95 transition-all text-xs uppercase tracking-widest cursor-pointer"
                >
                  {language === 'he' ? 'כן, מחק' : 'Yes, Delete'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 2. Custom Confirmation Modal for Deleting a SYSTEM ALERT */}
      <AnimatePresence>
        {systemAlertToDelete && (
          <div key="system-alert-delete-modal-portal" className="fixed inset-0 z-[10100] flex items-center justify-center p-4">
            <motion.div
              key="sys-delete-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => setSystemAlertToDelete(null)}
              className="absolute inset-0 bg-black"
            />
            
            <motion.div
              key="sys-delete-card"
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className={`rounded-[2rem] p-8 max-w-sm w-full relative z-10 shadow-[0_25px_60px_rgba(0,0,0,0.9)] space-y-6 text-center font-sans border ${
                isLight ? 'bg-white border-slate-200' : 'bg-[#0b141d] border-[#1f3a52]'
              }`}
            >
              <div className="w-16 h-16 bg-sky-500/10 border border-sky-500/30 rounded-2xl flex items-center justify-center text-sky-400 mx-auto">
                <Trash2 size={28} />
              </div>

              <div className="space-y-2">
                <h3 className={`text-xl font-bold tracking-tight ${isLight ? 'text-slate-900' : 'text-white'}`}>
                  {language === 'he' ? 'למחוק התראת מערכת?' : 'Delete System Alert?'}
                </h3>
                <p className={`text-xs font-semibold leading-relaxed max-w-[280px] mx-auto ${
                  isLight ? 'text-slate-600' : 'text-slate-300'
                }`}>
                  {language === 'he' ? (
                    <>האם אתה בטוח שברצונך למחוק את התראת המערכת <span className="text-sky-400 font-bold">"{systemAlertToDelete.title}"</span>? פעולה זו תסיר את הפריט מרשימת ההתראות.</>
                  ) : (
                    <>Are you sure you want to delete this system alert: <span className="text-sky-400 font-bold">"{systemAlertToDelete.title}"</span>? This will remove it from your alerts.</>
                  )}
                </p>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setSystemAlertToDelete(null)}
                  className={`flex-1 border font-extrabold py-4 rounded-xl active:scale-95 transition-all text-xs uppercase tracking-widest cursor-pointer ${
                    isLight 
                      ? 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-700' 
                      : 'bg-[#121914] hover:bg-[#1b251e] border-[#1d2620] text-[#869486] hover:text-white'
                  }`}
                >
                  {language === 'he' ? 'ביטול' : 'Cancel'}
                </button>
                <button
                  onClick={() => executeDeleteSystemAlert(systemAlertToDelete)}
                  className="flex-1 bg-red-500 hover:bg-red-600 text-black font-extrabold py-4 rounded-xl active:scale-95 transition-all text-xs uppercase tracking-widest cursor-pointer"
                >
                  {language === 'he' ? 'כן, מחק' : 'Yes, Delete'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 3. Custom Bulk Deletion Confirmation Modal */}
      <AnimatePresence>
        {showBulkDeleteConfirm && (
          <div key="bulk-delete-modal-portal" className="fixed inset-0 z-[10100] flex items-center justify-center p-4">
            <motion.div
              key="bulk-delete-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowBulkDeleteConfirm(false)}
              className="absolute inset-0 bg-black"
            />
            
            <motion.div
              key="bulk-delete-card"
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className={`rounded-[2rem] p-8 max-w-sm w-full relative z-10 shadow-[0_25px_60px_rgba(0,0,0,0.9)] space-y-6 text-center font-sans border ${
                isLight ? 'bg-white border-slate-200' : 'bg-[#0e1410] border-[#1d2620]'
              }`}
            >
              <div className="w-16 h-16 bg-red-400/10 border border-red-400/25 rounded-2xl flex items-center justify-center text-red-400 mx-auto">
                <Trash2 size={28} />
              </div>

              <div className="space-y-2">
                <h3 className={`text-xl font-bold tracking-tight ${isLight ? 'text-slate-900' : 'text-white'}`}>
                  {language === 'he' ? `למחוק ${selectedForDeletion.length} התראות?` : `Delete ${selectedForDeletion.length} Alerts?`}
                </h3>
                <p className={`text-xs font-semibold leading-relaxed max-w-[280px] mx-auto ${
                  isLight ? 'text-slate-500' : 'text-[#869486]'
                }`}>
                  {language === 'he' ? (
                    <>האם אתה בטוח שברצונך למחוק את כל <span className="text-red-400 font-bold">{selectedForDeletion.length}</span> הפריטים שנבחרו? פעולה זו בלתי הפיכה.</>
                  ) : (
                    <>Are you sure you want to delete all <span className="text-red-400 font-bold">{selectedForDeletion.length}</span> selected items? This action cannot be undone.</>
                  )}
                </p>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setShowBulkDeleteConfirm(false)}
                  className={`flex-1 border font-extrabold py-4 rounded-xl active:scale-95 transition-all text-xs uppercase tracking-widest cursor-pointer ${
                    isLight 
                      ? 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-700' 
                      : 'bg-[#121914] hover:bg-[#1b251e] border-[#1d2620] text-[#869486] hover:text-white'
                  }`}
                >
                  {language === 'he' ? 'ביטול' : 'Cancel'}
                </button>
                <button
                  onClick={executeBulkDeletion}
                  className="flex-1 bg-red-500 hover:bg-red-600 text-black font-extrabold py-4 rounded-xl active:scale-95 transition-all text-xs uppercase tracking-widest cursor-pointer"
                >
                  {language === 'he' ? 'כן, מחק הכל' : 'Yes, Delete All'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

