import React from 'react';
import { usePermission } from '../lib/supabase';
import { AlertCircle } from 'lucide-react';

interface PermissionGuardProps {
  resource: 'users' | 'students' | 'courses' | 'payments' | 'attendance' | 'certificates' | 'reports';
  action: 'create' | 'read' | 'update' | 'delete';
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

const PermissionGuard: React.FC<PermissionGuardProps> = ({ 
  resource, 
  action, 
  children, 
  fallback 
}) => {
  const [hasPermission, setHasPermission] = React.useState<boolean | null>(null);
  const { checkPermission } = usePermission();

  React.useEffect(() => {
    const checkAccess = async () => {
      const permitted = await checkPermission(resource, action);
      setHasPermission(permitted);
    };
    checkAccess();
  }, [resource, action]);

  if (hasPermission === null) {
    return null; // Loading state
  }

  if (!hasPermission) {
    return fallback || (
      <div className="flex items-center gap-2 p-4 bg-red-50 text-red-700 rounded-lg">
        <AlertCircle className="h-5 w-5 flex-shrink-0" />
        <p>عذراً، ليس لديك صلاحية لتنفيذ هذا الإجراء</p>
      </div>
    );
  }

  return <>{children}</>;
};

export default PermissionGuard;