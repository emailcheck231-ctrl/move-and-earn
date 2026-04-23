import { useState, useEffect } from 'react';
import { useAuth } from '@/_core/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Download, Eye, Filter, Search, Trash2 } from 'lucide-react';
import { trpc } from '@/lib/trpc';

export default function AdminPanel() {
  const { user } = useAuth();
  const [selectedLeads, setSelectedLeads] = useState<number[]>([]);
  const [qualityFilter, setQualityFilter] = useState<'all' | 'high' | 'medium' | 'low'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Check if user is admin
  if (user?.role !== 'admin') {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-3xl font-serif font-light mb-4">Access Denied</h1>
          <p className="text-muted">You do not have permission to access this page.</p>
        </div>
      </div>
    );
  }

  const { data: allLeads = [] } = trpc.leads.list.useQuery();
  const exportMutation = trpc.leads.export.useMutation();

  const filteredLeads = allLeads.filter(lead => {
    const matchesQuality = qualityFilter === 'all' || lead.leadQuality === qualityFilter;
    const matchesSearch = !searchTerm || 
      lead.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.name?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesQuality && matchesSearch;
  });

  const handleSelectAll = () => {
    if (selectedLeads.length === filteredLeads.length) {
      setSelectedLeads([]);
    } else {
      setSelectedLeads(filteredLeads.map(l => l.id));
    }
  };

  const handleToggleLead = (id: number) => {
    setSelectedLeads(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const handleExport = async () => {
    if (selectedLeads.length === 0) {
      alert('Please select leads to export');
      return;
    }

    try {
      await exportMutation.mutateAsync({ leadIds: selectedLeads });
      alert(`Successfully marked ${selectedLeads.length} leads as exported`);
      setSelectedLeads([]);
    } catch (error) {
      alert('Error exporting leads');
    }
  };

  const handleDownloadCSV = () => {
    if (filteredLeads.length === 0) {
      alert('No leads to download');
      return;
    }

    // Prepare CSV data
    const headers = ['ID', 'Email', 'Name', 'Phone', 'Nationality', 'Profession', 'Income', 'Quality', 'Applications', 'Total Spent', 'Exported', 'Created'];
    const rows = filteredLeads.map(lead => [
      lead.id,
      lead.email,
      lead.name || '',
      lead.phone || '',
      lead.nationality || '',
      lead.profession || '',
      lead.income || '',
      lead.leadQuality,
      lead.applicationCount || 0,
      lead.totalSpent || '0',
      lead.exported ? 'Yes' : 'No',
      new Date(lead.createdAt).toLocaleDateString(),
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(',')),
    ].join('\n');

    // Download CSV
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `leads-export-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <h1 className="text-3xl font-serif font-light">Lead Management</h1>
          <p className="text-muted text-sm mt-1">Manage and export qualified leads</p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Stats */}
        <div className="grid md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Leads', value: allLeads.length },
            { label: 'High Quality', value: allLeads.filter(l => l.leadQuality === 'high').length },
            { label: 'Medium Quality', value: allLeads.filter(l => l.leadQuality === 'medium').length },
            { label: 'Exported', value: allLeads.filter(l => l.exported).length },
          ].map(stat => (
            <div key={stat.label} className="p-4 rounded-lg border border-border bg-card/50">
              <div className="text-2xl font-serif font-bold text-accent">{stat.value}</div>
              <div className="text-xs text-muted uppercase tracking-wider mt-2">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Filters and Actions */}
        <div className="mb-6 space-y-4">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3 w-4 h-4 text-muted" />
              <input
                type="text"
                placeholder="Search by email or name..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-lg bg-background border border-border text-foreground placeholder-muted focus:outline-none focus:border-accent"
              />
            </div>

            {/* Quality Filter */}
            <select
              value={qualityFilter}
              onChange={e => setQualityFilter(e.target.value as any)}
              className="px-4 py-2 rounded-lg bg-background border border-border text-foreground focus:outline-none focus:border-accent"
            >
              <option value="all">All Quality</option>
              <option value="high">High Quality</option>
              <option value="medium">Medium Quality</option>
              <option value="low">Low Quality</option>
            </select>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-2">
            <button
              onClick={handleSelectAll}
              className="px-4 py-2 rounded-lg font-semibold text-accent border border-accent hover:bg-accent/10 transition-all"
            >
              {selectedLeads.length === filteredLeads.length ? 'Deselect All' : 'Select All'}
            </button>
            <button
              onClick={handleDownloadCSV}
              className="px-4 py-2 rounded-lg font-semibold bg-secondary text-primary-foreground hover:bg-secondary/80 transition-all flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              Download CSV
            </button>
            <button
              onClick={handleExport}
              disabled={selectedLeads.length === 0}
              className={`px-4 py-2 rounded-lg font-semibold transition-all flex items-center gap-2 ${
                selectedLeads.length === 0
                  ? 'bg-muted/20 text-muted cursor-default'
                  : 'bg-accent text-primary-foreground hover:bg-gold2'
              }`}
            >
              <Eye className="w-4 h-4" />
              Mark as Exported ({selectedLeads.length})
            </button>
          </div>
        </div>

        {/* Leads Table */}
        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-card/50">
                <th className="px-6 py-3 text-left">
                  <input
                    type="checkbox"
                    checked={selectedLeads.length === filteredLeads.length && filteredLeads.length > 0}
                    onChange={handleSelectAll}
                    className="w-4 h-4 cursor-pointer"
                  />
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-muted">Email</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-muted">Name</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-muted">Profession</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-muted">Quality</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-muted">Apps</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-muted">Spent</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-muted">Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredLeads.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-8 text-center text-muted">
                    No leads found
                  </td>
                </tr>
              ) : (
                filteredLeads.map(lead => (
                  <tr key={lead.id} className="border-b border-border hover:bg-card/30 transition-colors">
                    <td className="px-6 py-3">
                      <input
                        type="checkbox"
                        checked={selectedLeads.includes(lead.id)}
                        onChange={() => handleToggleLead(lead.id)}
                        className="w-4 h-4 cursor-pointer"
                      />
                    </td>
                    <td className="px-6 py-3 text-sm">{lead.email}</td>
                    <td className="px-6 py-3 text-sm">{lead.name || '—'}</td>
                    <td className="px-6 py-3 text-sm text-muted">{lead.profession || '—'}</td>
                    <td className="px-6 py-3 text-sm">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        lead.leadQuality === 'high' ? 'bg-secondary/20 text-secondary' :
                        lead.leadQuality === 'medium' ? 'bg-accent/20 text-accent' :
                        'bg-muted/20 text-muted'
                      }`}>
                        {lead.leadQuality}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-sm">{lead.applicationCount || 0}</td>
                    <td className="px-6 py-3 text-sm">${lead.totalSpent || '0'}</td>
                    <td className="px-6 py-3 text-sm">
                      {lead.exported ? (
                        <span className="text-secondary">Exported</span>
                      ) : (
                        <span className="text-muted">Pending</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Info */}
        <div className="mt-6 p-4 rounded-lg bg-card/50 border border-border text-sm text-muted">
          <p>
            <strong>Tip:</strong> Select leads and click "Mark as Exported" to track which leads have been shared with partners. Download CSV for bulk export to third-party services.
          </p>
        </div>
      </main>
    </div>
  );
}
