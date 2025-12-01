import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import QuizAttempt from './pages/QuizAttempt';
import UnitSelection from './pages/UnitSelection';
import SolveCodingProblem from './pages/SolveCodingProblem';
import ProblemList from './components/codemaster/ProblemList';
import ProblemDetail from './components/codemaster/ProblemDetail';
import TeacherProblemBank from './components/codemaster/teacher/TeacherProblemBank';
import type { ReactNode } from 'react';

export interface RouteConfig {
  name: string;
  path: string;
  element: ReactNode;
  visible?: boolean;
}

const routes: RouteConfig[] = [
  {
    name: 'Home',
    path: '/',
    element: <Home />,
    visible: true
  },
  {
    name: 'Unit Selection',
    path: '/unit-selection',
    element: <UnitSelection />,
    visible: false
  },
  {
    name: 'Dashboard',
    path: '/dashboard',
    element: <Dashboard />,
    visible: true
  },
  {
    name: 'Quiz Attempt',
    path: '/quiz/:quizId',
    element: <QuizAttempt />,
    visible: false
  },
  {
    name: 'Solve Coding Problem',
    path: '/coding/:id',
    element: <SolveCodingProblem />,
    visible: false
  },
  {
    name: 'CodeMaster',
    path: '/codemaster',
    element: <ProblemList />,
    visible: true
  },
  {
    name: 'Problem Detail',
    path: '/codemaster/problem/:problemId',
    element: <ProblemDetail />,
    visible: false
  },
  {
    name: 'Teacher Problem Bank',
    path: '/codemaster/teacher',
    element: <TeacherProblemBank />,
    visible: false
  },
  {
    name: 'Login',
    path: '/login',
    element: <Login />,
    visible: false
  }
];

export default routes;