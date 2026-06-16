import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from '@/components/layout/MainLayout';
import Dashboard from '@/pages/Dashboard';
import Drugs from '@/pages/Drugs';
import Prescriptions from '@/pages/Prescriptions';
import Members from '@/pages/Members';
import Replenishment from '@/pages/Replenishment';
import Insurance from '@/pages/Insurance';
import Inspection from '@/pages/Inspection';
import { useEffect } from 'react';
import { useAppStore } from '@/store/useAppStore';

function App() {
  const { fetchRegions, fetchStores } = useAppStore();

  useEffect(() => {
    fetchRegions();
    fetchStores();
  }, [fetchRegions, fetchStores]);

  return (
    <Router>
      <MainLayout>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/drugs" element={<Drugs />} />
          <Route path="/drugs/warehouse" element={<Drugs />} />
          <Route path="/prescriptions" element={<Prescriptions />} />
          <Route path="/prescriptions/workbench" element={<Prescriptions />} />
          <Route path="/members" element={<Members />} />
          <Route path="/replenishment" element={<Replenishment />} />
          <Route path="/insurance" element={<Insurance />} />
          <Route path="/inspection" element={<Inspection />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </MainLayout>
    </Router>
  );
}

export default App;
