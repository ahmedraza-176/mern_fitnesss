import { Routes, Route, Navigate } from 'react-router-dom';
import PublicLayout from '../components/layout/PublicLayout.jsx';
import OnboardingLayout from '../components/layout/OnboardingLayout.jsx';
import AppShell from '../components/layout/AppShell.jsx';
import RequireAuth from '../components/layout/RequireAuth.jsx';
import RequireAdmin from '../components/layout/RequireAdmin.jsx';
import RedirectIfAuthed from '../components/layout/RedirectIfAuthed.jsx';

import Home from '../pages/public/Home.jsx';
import Features from '../pages/public/Features.jsx';
import About from '../pages/public/About.jsx';
import Help from '../pages/public/Help.jsx';
import Contact from '../pages/public/Contact.jsx';
import Legal from '../pages/public/Legal.jsx';
import NotFound from '../pages/public/NotFound.jsx';

import Login from '../pages/auth/Login.jsx';
import Register from '../pages/auth/Register.jsx';
import VerifyEmail from '../pages/auth/VerifyEmail.jsx';
import ForgotPassword from '../pages/auth/ForgotPassword.jsx';
import ResetPassword from '../pages/auth/ResetPassword.jsx';

import OnboardingDetails from '../pages/onboarding/OnboardingDetails.jsx';
import OnboardingPreferences from '../pages/onboarding/OnboardingPreferences.jsx';
import OnboardingGoals from '../pages/onboarding/OnboardingGoals.jsx';

import Dashboard from '../pages/app/Dashboard.jsx';
import Workouts from '../pages/app/Workouts.jsx';
import WorkoutHistoryDetail from '../pages/app/WorkoutHistoryDetail.jsx';
import ActiveSession from '../pages/app/ActiveSession.jsx';
import Calendar from '../pages/app/Calendar.jsx';
import Nutrition from '../pages/app/Nutrition.jsx';
import Progress from '../pages/app/Progress.jsx';
import Goals from '../pages/app/Goals.jsx';
import Assistant from '../pages/app/Assistant.jsx';
import Settings from '../pages/app/Settings.jsx';

import AdminLayout from '../pages/admin/AdminLayout.jsx';
import AdminOverview from '../pages/admin/AdminOverview.jsx';
import AdminUsers from '../pages/admin/AdminUsers.jsx';
import AdminSupport from '../pages/admin/AdminSupport.jsx';
import AdminFoods from '../pages/admin/AdminFoods.jsx';

export default function App() {
  return (
    <Routes>
      
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/features" element={<Features />} />
        <Route path="/about" element={<About />} />
        <Route path="/help" element={<Help />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/privacy" element={<Legal page="privacy" />} />
        <Route path="/terms" element={<Legal page="terms" />} />
      </Route>

      
      <Route element={<RedirectIfAuthed />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
      </Route>
      <Route path="/verify-email/:token" element={<VerifyEmail />} />
      <Route path="/reset-password/:token" element={<ResetPassword />} />

      
      <Route element={<RequireAuth />}>
        <Route element={<OnboardingLayout />}>
          <Route path="/onboarding/details" element={<OnboardingDetails />} />
          <Route path="/onboarding/preferences" element={<OnboardingPreferences />} />
          <Route path="/onboarding/goals" element={<OnboardingGoals />} />
        </Route>

        
        <Route path="/app" element={<AppShell />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="workouts" element={<Workouts />} />
          <Route path="workouts/sessions/:id" element={<WorkoutHistoryDetail />} />
          <Route path="workouts/active" element={<ActiveSession />} />
          <Route path="calendar" element={<Calendar />} />
          <Route path="nutrition" element={<Nutrition />} />
          <Route path="progress" element={<Progress />} />
          <Route path="goals" element={<Goals />} />
          <Route path="assistant" element={<Assistant />} />
          <Route path="settings" element={<Settings />} />
        </Route>

        
        <Route element={<RequireAdmin />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminOverview />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="support" element={<AdminSupport />} />
            <Route path="foods" element={<AdminFoods />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
