import { Fragment, type ReactNode } from 'react'
import { createHashRouter, Navigate, Outlet, RouterProvider, useLocation, useParams } from 'react-router-dom'
import { JumpPanel } from './flows/jump/JumpPanel'
import { PersonaSwitcher } from './components/shell/PersonaSwitcher'
import { Splash } from './components/shell/Splash'
import { ToastProvider } from './components/ui/Toast'
import { TestDock } from './components/ui/TestAid'
import { SessionExpired } from './flows/a3/SessionExpired'
import {
  CheckEmailPage,
  EmailSignUpPage,
  GoogleSignInPage,
  ProfileSetupPage,
  SignUpPage,
  VerifyLinkPage,
} from './flows/a1/SignUpScreens'
import { ForgotPasswordPage, LogInPage, ResetPasswordPage } from './flows/a3/LogInScreens'
import { UpgradePage } from './flows/m1/UpgradePage'
import { CheckoutPage } from './flows/m1/CheckoutPage'
import { EnterprisePage } from './flows/m1/EnterprisePage'
import { ProjectOverviewPage } from './pages/projects/ProjectOverviewPage'
import { OverviewDemo } from './pages/projects/OverviewDemo'
import { DashboardPage } from './pages/dashboard/DashboardPage'
import { CommunityPage, ThreadPage } from './pages/community/CommunityScreens'
import { NewThreadPage } from './pages/community/NewThreadPage'
import { SharePage } from './flows/d4/SharePage'
import { CreatorProfilePage } from './pages/community/CreatorProfilePage'
import { BotBuilderRoute } from './flows/b1/BotBuilderPage'
import { LeaderboardsPage } from './flows/b4/LeaderboardsPage'
import { BotDetailPage, MyBotsPage } from './flows/b2/MyBots'
import { GameDetailPage } from './pages/game/GameDetailPage'
import { ItemDetailPage } from './pages/library/ItemDetailPage'
import { LibraryPage } from './pages/library/LibraryPage'
import { MyLibraryPage } from './pages/library/MyLibraryPage'
import { SettingsPage } from './flows/a2/SettingsPage'
import { ProjectChatPage } from './flows/c1/ProjectChatPage'
import { UploadPage } from './flows/c2/UploadPage'
import { GuestChatPage } from './flows/g2/GuestChatPage'
import { LandingPage } from './pages/landing/LandingPage'
import { DesignSystemPage } from './pages/design-system/DesignSystemPage'
import { FlowsPage } from './pages/flows/FlowsPage'
import { GateProvider } from './state/pendingAction'
import { PersonaProvider } from './state/persona'

/** A new navigation (even to the same address) starts the screen fresh: TEST jump links rely on this. */
function Fresh({ children }: { children: ReactNode }) {
  const { key } = useLocation()
  return <Fragment key={key}>{children}</Fragment>
}

function JumpKey({ children }: { children: ReactNode }) {
  const { state } = useLocation()
  return <Fragment key={String((state as { jump?: number } | null)?.jump ?? '')}>{children}</Fragment>
}

function Root() {
  return (
    <GateProvider>
      <TestDock>
        {/* A TEST jump link carries a fresh `jump` value, so its screen starts new even if it is already open. */}
        <JumpKey>
          <Outlet />
        </JumpKey>
        <SessionExpired />
        <JumpPanel />
      </TestDock>
      <PersonaSwitcher />
      <Splash />
    </GateProvider>
  )
}

// Hash routes (/#/flows) so the static build works on any host without server rewrites.
const router = createHashRouter([
  {
    element: <Root />,
    children: [
      { path: '/', element: <LandingPage /> },
      { path: '/chat', element: <GuestChatPage /> },
      { path: '/project/new', element: <NewProjectRoute /> },
      { path: '/project/upload', element: <UploadPage /> },
      { path: '/project/overview', element: <OverviewDemo /> },
      { path: '/project/:id', element: <DraftRoute /> },
      { path: '/upgrade', element: <UpgradePage /> },
      { path: '/upgrade/checkout', element: <CheckoutPage /> },
      { path: '/upgrade/enterprise', element: <EnterprisePage /> },
      { path: '/projects/:id', element: <ProjectOverviewPage /> },
      { path: '/sign-up', element: <SignUpPage /> },
      { path: '/sign-up/google', element: <GoogleSignInPage /> },
      { path: '/sign-up/email', element: <EmailSignUpPage /> },
      { path: '/sign-up/check-email', element: <CheckEmailPage /> },
      { path: '/verify', element: <VerifyLinkPage /> },
      { path: '/sign-up/profile', element: <ProfileSetupPage /> },
      { path: '/log-in', element: <LogInPage /> },
      { path: '/log-in/forgot', element: <ForgotPasswordPage /> },
      { path: '/log-in/reset', element: <ResetPasswordPage /> },
      { path: '/dashboard', element: <DashboardPage /> },
      { path: '/library', element: <LibraryPage /> },
      { path: '/library/share', element: <SharePage /> },
      { path: '/library/item/:id', element: <ItemDetailPage /> },
      { path: '/my-library', element: <MyLibraryPage /> },
      { path: '/settings', element: <SettingsPage /> },
      { path: '/game/:id', element: <Fresh><GameDetailPage /></Fresh> },
      { path: '/game/:id/bot', element: <Fresh><BotBuilderRoute /></Fresh> },
      { path: '/game/:id/bot/:botId', element: <Fresh><BotBuilderRoute /></Fresh> },
      { path: '/game/:id/leaderboards', element: <Fresh><LeaderboardsPage /></Fresh> },
      { path: '/bots', element: <Fresh><MyBotsPage /></Fresh> },
      { path: '/bots/:id', element: <Fresh><BotDetailPage /></Fresh> },
      { path: '/community', element: <CommunityPage /> },
      { path: '/community/new', element: <NewThreadPage /> },
      { path: '/community/:id', element: <ThreadPage /> },
      { path: '/creator/:id', element: <CreatorProfilePage /> },
      { path: '/design-system', element: <DesignSystemPage /> },
      { path: '/flows', element: <FlowsPage /> },
      { path: '*', element: <Navigate to="/flows" replace /> },
    ],
  },
])

export function App() {
  return (
    <PersonaProvider>
      <ToastProvider>
        <RouterProvider router={router} />
      </ToastProvider>
    </PersonaProvider>
  )
}

/** Every visit to /project/new is a new project, even from /project/new itself (sidebar "New Project"). */
function NewProjectRoute() {
  const location = useLocation()
  return <ProjectChatPage key={location.key} />
}

/** C3: open a saved draft ("century" is the seeded Century Card Game from C1). */
function DraftRoute() {
  const location = useLocation()
  const { id } = useParams()
  return <ProjectChatPage key={location.key} draftId={id} />
}
