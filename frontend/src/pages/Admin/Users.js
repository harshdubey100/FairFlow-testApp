import { useEffect, useState } from 'react';
import axios from 'axios';
import { Sidebar } from '../../components/Layout/Sidebar';
import { Header } from '../../components/Layout/Header';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { toast } from 'sonner';
import { UserPlus, Shield, User } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../components/ui/select';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const Users = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await axios.get(`${API}/admin/users`);
      setUsers(response.data);
    } catch (error) {
      console.error('Failed to fetch users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      await axios.post(`${API}/admin/users/${userId}/role?role=${newRole}`);
      toast.success('Role updated successfully');
      await fetchUsers();
    } catch (error) {
      toast.error('Failed to update role');
    }
  };

  return (
    <div className="flex">
      <Sidebar />
      <div className="flex-1 ml-64 min-h-screen bg-[#09090B]">
        <Header title="Users" subtitle="Manage team members and roles" />

        <main className="p-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <div className="bg-[#18181B] border border-[#27272A] rounded-md px-4 py-2">
                <span className="text-sm text-[#A1A1AA]">
                  Total: <span className="text-white font-medium">{users.length}</span>
                </span>
              </div>
            </div>
            <Button data-testid="add-user-button" className="bg-[#3B82F6] hover:bg-[#2563EB] text-white">
              <UserPlus className="w-4 h-4 mr-2" />
              Add User
            </Button>
          </div>

          <div className="bg-[#18181B] border border-[#27272A] rounded-md overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-[#27272A] bg-[#09090B]">
                    <th className="text-left py-4 px-6 text-sm font-medium text-[#A1A1AA]">User</th>
                    <th className="text-left py-4 px-6 text-sm font-medium text-[#A1A1AA]">Email</th>
                    <th className="text-left py-4 px-6 text-sm font-medium text-[#A1A1AA]">Role</th>
                    <th className="text-left py-4 px-6 text-sm font-medium text-[#A1A1AA]">Points</th>
                    <th className="text-left py-4 px-6 text-sm font-medium text-[#A1A1AA]">Skills</th>
                    <th className="text-left py-4 px-6 text-sm font-medium text-[#A1A1AA]">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={6} className="text-center py-8 text-[#A1A1AA]">
                        Loading...
                      </td>
                    </tr>
                  ) : (
                    users.map((user) => (
                      <tr
                        key={user.id}
                        data-testid={`user-row-${user.id}`}
                        className="border-b border-[#27272A] hover:bg-[#09090B] transition-colors"
                      >
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-[#3B82F6] flex items-center justify-center text-white font-bold">
                              {user.full_name?.charAt(0)}
                            </div>
                            <div>
                              <p className="text-sm font-medium text-white">{user.full_name}</p>
                              <p className="text-xs text-[#71717A]">{user.company_name || 'N/A'}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-6 text-sm text-[#A1A1AA]">{user.email}</td>
                        <td className="py-4 px-6">
                          <Select
                            value={user.role}
                            onValueChange={(value) => handleRoleChange(user.id, value)}
                          >
                            <SelectTrigger
                              data-testid={`role-select-${user.id}`}
                              className="w-32 bg-transparent border-[#3F3F46] text-white h-8 text-sm"
                            >
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="bg-[#18181B] border-[#3F3F46] text-white">
                              <SelectItem value="employee">Employee</SelectItem>
                              <SelectItem value="admin">Admin</SelectItem>
                            </SelectContent>
                          </Select>
                        </td>
                        <td className="py-4 px-6 text-sm font-bold text-[#3B82F6]">{user.points}</td>
                        <td className="py-4 px-6">
                          <div className="flex flex-wrap gap-1">
                            {user.skills?.slice(0, 3).map((skill, idx) => (
                              <span
                                key={idx}
                                className="px-2 py-0.5 bg-[#3B82F6]/10 text-[#3B82F6] text-xs rounded"
                              >
                                {skill}
                              </span>
                            ))}
                            {user.skills?.length > 3 && (
                              <span className="px-2 py-0.5 text-[#71717A] text-xs">
                                +{user.skills.length - 3}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-4 px-6">
                          <Button
                            data-testid={`view-user-${user.id}`}
                            variant="ghost"
                            className="text-[#3B82F6] hover:text-[#2563EB] hover:bg-[#09090B] h-8 px-3"
                          >
                            View
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};