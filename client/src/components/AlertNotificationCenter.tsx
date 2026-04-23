import React, { useState, useEffect } from 'react';
import { AlertCircle, CheckCircle, AlertTriangle, Info, X } from 'lucide-react';
import { Alert as AlertType } from '../../../shared/types/chat';

interface AlertCenterProps {
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';
}

let alertStore: AlertType[] = [];
let listeners: ((alerts: AlertType[]) => void)[] = [];

export function showAlert(
  title: string,
  message: string,
  type: 'success' | 'error' | 'warning' | 'info' | 'chat' = 'info',
  duration?: number,
) {
  const alert: AlertType = {
    id: `${Date.now()}-${Math.random()}`,
    type,
    title,
    message,
    timestamp: Date.now(),
    duration: duration || (type === 'success' ? 3000 : 5000),
    read: false,
    userId: 'current',
  };

  alertStore = [...alertStore, alert];
  notifyListeners();

  if (alert.duration) {
    setTimeout(() => {
      removeAlert(alert.id);
    }, alert.duration);
  }
}

export const showToast = showAlert;

function removeAlert(id: string) {
  alertStore = alertStore.filter(a => a.id !== id);
  notifyListeners();
}

function notifyListeners() {
  listeners.forEach(listener => listener([...alertStore]));
}

function subscribe(listener: (alerts: AlertType[]) => void) {
  listeners.push(listener);
  return () => {
    listeners = listeners.filter(l => l !== listener);
  };
}

export function AlertNotificationCenter({ position = 'top-right' }: AlertCenterProps) {
  const [alerts, setAlerts] = useState<AlertType[]>([]);

  useEffect(() => {
    const unsubscribe = subscribe(setAlerts);
    return unsubscribe;
  }, []);

  const positionClasses = {
    'top-right': 'top-4 right-4',
    'top-left': 'top-4 left-4',
    'bottom-right': 'bottom-4 right-4',
    'bottom-left': 'bottom-4 left-4',
  };

  return (
    <div className={`fixed ${positionClasses[position]} z-[9999] space-y-2`}>
      {alerts.map(alert => (
        <AlertCard
          key={alert.id}
          alert={alert}
          onClose={() => removeAlert(alert.id)}
        />
      ))}
    </div>
  );
}

interface AlertCardProps {
  alert: AlertType;
  onClose: () => void;
}

function AlertCard({ alert, onClose }: AlertCardProps) {
  const getStyles = (type: string) => {
    switch (type) {
      case 'success':
        return 'bg-green-50 border-green-200 text-green-800';
      case 'error':
        return 'bg-red-50 border-red-200 text-red-800';
      case 'warning':
        return 'bg-yellow-50 border-yellow-200 text-yellow-800';
      case 'info':
        return 'bg-blue-50 border-blue-200 text-blue-800';
      case 'chat':
        return 'bg-gradient-to-r from-amber-50 to-teal-50 border-amber-200 text-amber-800';
      default:
        return 'bg-gray-50 border-gray-200 text-gray-800';
    }
  };

  const getIcon = (type: string) => {
    const iconClass = 'h-5 w-5';
    switch (type) {
      case 'success':
        return <CheckCircle className={`${iconClass} text-green-500`} />;
      case 'error':
        return <AlertCircle className={`${iconClass} text-red-500`} />;
      case 'warning':
        return <AlertTriangle className={`${iconClass} text-yellow-500`} />;
      case 'chat':
        return <Info className={`${iconClass} text-amber-500`} />;
      default:
        return <Info className={`${iconClass} text-blue-500`} />;
    }
  };

  return (
    <div
      className={`flex w-full max-w-md gap-3 rounded-lg border px-4 py-3 shadow-lg transition-all animate-in ${
        getStyles(alert.type)
      }`}
    >
      <div className="flex-shrink-0 pt-0.5">{getIcon(alert.type)}</div>
      <div className="flex-1">
        {alert.title && <h3 className="font-semibold">{alert.title}</h3>}
        <p className="text-sm opacity-90">{alert.message}</p>
      </div>
      <button
        onClick={onClose}
        className="flex-shrink-0 opacity-50 hover:opacity-100"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

export function useAlert() {
  return {
    success: (message: string, title = 'Success') =>
      showAlert(title, message, 'success'),
    error: (message: string, title = 'Error') =>
      showAlert(title, message, 'error'),
    warning: (message: string, title = 'Warning') =>
      showAlert(title, message, 'warning'),
    info: (message: string, title = 'Info') =>
      showAlert(title, message, 'info'),
    chat: (message: string, title = 'Chat') =>
      showAlert(title, message, 'chat'),
  };
}
