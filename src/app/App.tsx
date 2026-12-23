import { useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router'
import { authSession } from '../shared/api/authSession'
import { AuthCallbackPage } from '../pages/auth/AuthCallbackPage'
import { LandingPage } from '../pages/landing/LandingPage'
import { StartPage } from '../pages/start/StartPage'
import { WelcomePage } from '../pages/welcome/WelcomePage'
import { ProfilePage } from '../pages/profile/ProfilePage'
import { ConnectionsPage } from '../pages/connections/ConnectionsPage'
import { ConnectionDetailPage } from '../pages/connections/ConnectionDetailPage'
import { ConnectionCallbackPage } from '../pages/connections/ConnectionCallbackPage'
import { DiscordConnectPage } from '../pages/connections/DiscordConnectPage'
import { RulesPage } from '../pages/rules/RulesPage'
import { RuleEditorPage } from '../pages/rules/RuleEditorPage'
import { InboxPage } from '../pages/inbox/InboxPage'
import { MessagePage } from '../pages/inbox/MessagePage'
import { CategoryEditorPage } from '../pages/inbox/CategoryEditorPage'
import { AppShell } from './AppShell'
import { RequireAuth } from './RequireAuth'
import { queryClient } from './queryClient'

export function App() {
  const location = useLocation()
  useEffect(() => {
    if (location.pathname !== '/auth/callback' && location.pathname !== '/discord/connect') void authSession.restore()
  }, [location.pathname])
  useEffect(() => authSession.subscribe(() => {
    if (authSession.getSnapshot().status === 'anonymous') queryClient.clear()
  }), [])

  return <Routes>
    <Route path="/" element={<LandingPage />} />
    <Route path="/login" element={<StartPage />} />
    <Route path="/auth/callback" element={<AuthCallbackPage />} />
    <Route path="/discord/connect" element={<DiscordConnectPage />} />
    <Route element={<RequireAuth />}>
      <Route path="/welcome" element={<WelcomePage />} />
      <Route element={<AppShell />}>
        <Route path="/inbox" element={<InboxPage />} />
        <Route path="/messages/:id" element={<MessagePage />} />
        <Route path="/messages/:id/categories" element={<CategoryEditorPage />} />
        <Route path="/connections" element={<ConnectionsPage />} />
        <Route path="/connections/callback" element={<ConnectionCallbackPage />} />
        <Route path="/connections/:id" element={<ConnectionDetailPage />} />
        <Route path="/rules" element={<RulesPage />} />
        <Route path="/rules/new" element={<RuleEditorPage />} />
        <Route path="/rules/:ruleId/edit" element={<RuleEditorPage />} />
        <Route path="/profile" element={<ProfilePage />} />
      </Route>
    </Route>
    <Route path="*" element={<Navigate to="/inbox" replace />} />
  </Routes>
}
