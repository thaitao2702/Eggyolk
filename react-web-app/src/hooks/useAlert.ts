import { useState } from 'react';

export const useAlert = () => {
  const showAlert = (alert: { message: string; type: string }) => {
    // For web, we can use a simple console.log or implement a toast notification
    console.log(`Alert [${alert.type}]: ${alert.message}`);
    
    // In a real implementation, you might want to use a toast library
    // or dispatch to a global alert state
    if (alert.type === 'warning' || alert.type === 'error') {
      window.alert(alert.message);
    }
  };

  return { showAlert };
};
