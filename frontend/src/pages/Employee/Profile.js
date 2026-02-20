import { useState } from 'react';
import { Sidebar } from '../../components/Layout/Sidebar';
import { Header } from '../../components/Layout/Header';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { toast } from 'sonner';
import { User, Mail, Building, Globe, Tag } from 'lucide-react';

export const Profile = () => {
  const { user } = useAuth();
  const [editing, setEditing] = useState(false);

  const handleSave = () => {
    toast.success('Profile updated successfully!');
    setEditing(false);
  };

  return (
    <div className="flex">
      <Sidebar />
      <div className="flex-1 ml-64 min-h-screen bg-[#09090B]">
        <Header title="Profile" subtitle="Manage your account settings" />

        <main className="p-8">
          <div className="max-w-3xl">
            <div className="bg-[#18181B] border border-[#27272A] rounded-md p-8">
              <div className="flex items-center gap-6 mb-8">
                <div className="w-20 h-20 rounded-full bg-[#3B82F6] flex items-center justify-center text-white text-3xl font-bold">
                  {user?.full_name?.charAt(0)}
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                    {user?.full_name}
                  </h2>
                  <p className="text-sm text-[#A1A1AA] mt-1">{user?.role}</p>
                </div>
              </div>

              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label className="text-sm font-medium text-[#A1A1AA] mb-2 flex items-center gap-2">
                      <User className="w-4 h-4" />
                      Full Name
                    </Label>
                    <Input
                      data-testid="profile-name-input"
                      value={user?.full_name || ''}
                      disabled={!editing}
                      className="bg-transparent border-[#3F3F46] text-white h-10"
                    />
                  </div>

                  <div>
                    <Label className="text-sm font-medium text-[#A1A1AA] mb-2 flex items-center gap-2">
                      <Mail className="w-4 h-4" />
                      Email
                    </Label>
                    <Input
                      data-testid="profile-email-input"
                      value={user?.email || ''}
                      disabled
                      className="bg-transparent border-[#3F3F46] text-white h-10"
                    />
                  </div>

                  <div>
                    <Label className="text-sm font-medium text-[#A1A1AA] mb-2 flex items-center gap-2">
                      <Building className="w-4 h-4" />
                      Company
                    </Label>
                    <Input
                      data-testid="profile-company-input"
                      value={user?.company_name || 'N/A'}
                      disabled={!editing}
                      className="bg-transparent border-[#3F3F46] text-white h-10"
                    />
                  </div>

                  <div>
                    <Label className="text-sm font-medium text-[#A1A1AA] mb-2 flex items-center gap-2">
                      <Globe className="w-4 h-4" />
                      Language
                    </Label>
                    <Input
                      data-testid="profile-language-input"
                      value={user?.language || 'en'}
                      disabled={!editing}
                      className="bg-transparent border-[#3F3F46] text-white h-10"
                    />
                  </div>
                </div>

                <div>
                  <Label className="text-sm font-medium text-[#A1A1AA] mb-2 flex items-center gap-2">
                    <Tag className="w-4 h-4" />
                    Skills
                  </Label>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {user?.skills?.map((skill, idx) => (
                      <span
                        key={idx}
                        data-testid={`skill-badge-${idx}`}
                        className="px-3 py-1 bg-[#3B82F6]/10 border border-[#3B82F6]/20 text-[#3B82F6] text-sm rounded-md"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex gap-4 pt-4">
                  {editing ? (
                    <>
                      <Button
                        data-testid="save-profile-button"
                        onClick={handleSave}
                        className="bg-[#3B82F6] hover:bg-[#2563EB] text-white"
                      >
                        Save Changes
                      </Button>
                      <Button
                        data-testid="cancel-edit-button"
                        variant="outline"
                        onClick={() => setEditing(false)}
                        className="bg-transparent border-[#3F3F46] text-[#A1A1AA] hover:bg-[#18181B]"
                      >
                        Cancel
                      </Button>
                    </>
                  ) : (
                    <Button
                      data-testid="edit-profile-button"
                      onClick={() => setEditing(true)}
                      className="bg-[#3B82F6] hover:bg-[#2563EB] text-white"
                    >
                      Edit Profile
                    </Button>
                  )}
                </div>
              </div>
            </div>

            <div className="bg-[#18181B] border border-[#27272A] rounded-md p-6 mt-6">
              <h3 className="text-lg font-bold text-white mb-4" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                Notification Preferences
              </h3>
              <div className="space-y-4">
                {[
                  { label: 'Email notifications for new tickets', checked: true },
                  { label: 'Email notifications for ticket updates', checked: true },
                  { label: 'Weekly performance summary', checked: false },
                  { label: 'Reward redemption alerts', checked: true },
                ].map((pref, idx) => (
                  <label key={idx} className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      defaultChecked={pref.checked}
                      data-testid={`notification-${idx}`}
                      className="w-4 h-4 rounded bg-transparent border-[#3F3F46] text-[#3B82F6] focus:ring-[#3B82F6]"
                    />
                    <span className="text-sm text-[#A1A1AA]">{pref.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};