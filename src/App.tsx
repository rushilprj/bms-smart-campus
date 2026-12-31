import { LibraryPage } from '@/pages/library/LibraryPage'
import { LibrarianAccounts, LibraryProfile } from '@/pages/library/LibraryStaff'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from '@/contexts/AuthContext'
import { ProtectedRoute, PublicOnlyRoute } from '@/components/auth/ProtectedRoute'
import { PublicLayout } from '@/components/public/PublicLayout'
import { HomePage } from '@/pages/public/HomePage'
import {
  AboutPage,
  AcademicsPage,
  CampusPage,
  ContactPage,
} from '@/pages/public/PublicInfoPages'
import { PublicNoticesPage } from '@/pages/public/PublicNoticesPage'
import { PublicFacultyPage } from '@/pages/public/PublicFacultyPage'
import { PublicGalleryPage } from '@/pages/public/PublicGalleryPage'
import { StudentRegisterPage } from '@/pages/public/StudentRegisterPage'
import { RegistrationStatusPage } from '@/pages/public/RegistrationStatusPage'
import { LoginPage } from '@/pages/auth/LoginPage'
import { ForgotPasswordPage } from '@/pages/auth/ForgotPasswordPage'
import { ResetPasswordPage } from '@/pages/auth/ResetPasswordPage'
import {
  FacultyDashboard,
  HodDashboard,
  StudentDashboard,
} from '@/pages/dashboards/RoleDashboards'
import { HodCmsPage } from '@/pages/hod/HodCmsPage'
import { HodStudentsPage } from '@/pages/hod/HodStudentsPage'
import { HodFacultyPage } from '@/pages/hod/HodFacultyPage'
import { HodAcademicsPage } from '@/pages/hod/HodAcademicsPage'
import { HodActivityLogsPage } from '@/pages/hod/HodActivityLogsPage'
import { FacultyProfilePage } from '@/pages/faculty/FacultyProfilePage'
import { StudentProfilePage } from '@/pages/student/StudentProfilePage'
import { TimetableManagePage } from '@/pages/timetable/TimetableManagePage'
import { TimetableViewPage } from '@/pages/timetable/TimetableViewPage'
import { AttendanceMarkPage } from '@/pages/attendance/AttendanceMarkPage'
import { StudentAttendancePage } from '@/pages/attendance/StudentAttendancePage'
import { LeaveManagementPage } from '@/pages/leave/LeaveManagementPage'
import { NoticesPortalPage } from '@/pages/portal/NoticesPortalPage'
import { AcademicCalendarPage } from '@/pages/portal/AcademicCalendarPage'
import { ComplaintsPage } from '@/pages/portal/ComplaintsPage'

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Website Routes */}
          <Route path="/" element={<PublicLayout><HomePage /></PublicLayout>} />
          <Route path="/about" element={<PublicLayout><AboutPage /></PublicLayout>} />
          <Route path="/academics" element={<PublicLayout><AcademicsPage /></PublicLayout>} />
          <Route path="/faculty-profiles" element={<PublicLayout><PublicFacultyPage /></PublicLayout>} />
          <Route path="/campus" element={<PublicLayout><CampusPage /></PublicLayout>} />
          <Route path="/notices" element={<PublicLayout><PublicNoticesPage /></PublicLayout>} />
          <Route path="/gallery" element={<PublicLayout><PublicGalleryPage /></PublicLayout>} />
          <Route path="/contact" element={<PublicLayout><ContactPage /></PublicLayout>} />

          {/* Auth Routes */}
          <Route
            path="/login/faculty"
            element={
              <PublicOnlyRoute>
                <LoginPage mode="faculty" />
              </PublicOnlyRoute>
            }
          />
          <Route
            path="/login/student"
            element={
              <PublicOnlyRoute>
                <LoginPage mode="student" />
              </PublicOnlyRoute>
            }
          />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />

          <Route path="/register" element={<StudentRegisterPage />} />
          <Route path="/registration-status" element={<RegistrationStatusPage />} />

          {/* Role Dashboards */}
          <Route
            path="/hod"
            element={
              <ProtectedRoute allowedRoles={['hod']}>
                <HodDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/hod/students"
            element={
              <ProtectedRoute allowedRoles={['hod']}>
                <HodStudentsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/hod/cms"
            element={
              <ProtectedRoute allowedRoles={['hod']}>
                <HodCmsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/hod/faculty"
            element={
              <ProtectedRoute allowedRoles={['hod']}>
                <HodFacultyPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/hod/academics"
            element={
              <ProtectedRoute allowedRoles={['hod']}>
                <HodAcademicsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/hod/logs"
            element={
              <ProtectedRoute allowedRoles={['hod']}>
                <HodActivityLogsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/faculty"
            element={
              <ProtectedRoute allowedRoles={['faculty']}>
                <FacultyDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/faculty/profile"
            element={
              <ProtectedRoute allowedRoles={['faculty']}>
                <FacultyProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/profile"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentProfilePage />
              </ProtectedRoute>
            }
          />

          {/* Timetable, Attendance & Leave Routes */}
          <Route
            path="/timetable/manage"
            element={
              <ProtectedRoute allowedRoles={['hod', 'faculty']}>
                <TimetableManagePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/timetable"
            element={
              <ProtectedRoute allowedRoles={['hod', 'faculty', 'student']}>
                <TimetableViewPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/attendance/mark"
            element={
              <ProtectedRoute allowedRoles={['hod', 'faculty']}>
                <AttendanceMarkPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/attendance/my"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentAttendancePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/leave"
            element={
              <ProtectedRoute allowedRoles={['hod', 'faculty', 'student']}>
                <LeaveManagementPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/portal/notices"
            element={
              <ProtectedRoute allowedRoles={['hod', 'faculty', 'student']}>
                <NoticesPortalPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/portal/calendar"
            element={
              <ProtectedRoute allowedRoles={['hod', 'faculty', 'student']}>
                <AcademicCalendarPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/portal/complaints"
            element={
              <ProtectedRoute allowedRoles={['hod', 'faculty', 'student']}>
                <ComplaintsPage />
              </ProtectedRoute>
            }
          />

          <Route path="/library" element={
            <ProtectedRoute allowedRoles={['hod', 'librarian']}>
              <LibraryPage />
            </ProtectedRoute>
          } />
          <Route path="/library/issue" element={
            <ProtectedRoute allowedRoles={['hod', 'librarian']}>
              <LibraryPage />
            </ProtectedRoute>
          } />
          <Route path="/library/return" element={
            <ProtectedRoute allowedRoles={['hod', 'librarian']}>
              <LibraryPage />
            </ProtectedRoute>
          } />
          <Route path="/library/sales" element={
            <ProtectedRoute allowedRoles={['hod', 'librarian']}>
              <LibraryPage />
            </ProtectedRoute>
          } />
          <Route path="/library/history" element={
            <ProtectedRoute allowedRoles={['hod', 'librarian']}>
              <LibraryPage />
            </ProtectedRoute>
          } />
          <Route path="/hod/librarians" element={
            <ProtectedRoute allowedRoles={['hod']}>
              <LibrarianAccounts />
            </ProtectedRoute>
          } />
          <Route path="/library/profile" element={
            <ProtectedRoute allowedRoles={['librarian']}>
              <LibraryProfile />
            </ProtectedRoute>
          } />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
