import { useSelector } from 'react-redux';
import OwnerDashboard from './OwnerDashboard';
import UserDashboard from './UserDashboard';

const DashboardPage = () => {
  const { user } = useSelector((state) => state.auth);

  // Show owner dashboard for owners and admins
  if (user?.role === 'owner' || user?.role === 'admin') {
    return <OwnerDashboard />;
  }

  // Show user dashboard for regular users
  return <UserDashboard />;
};

export default DashboardPage;
