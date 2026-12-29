import { useState } from 'react';
import { useToast } from '../../shared/context/ToastContext';
import { useConfirm } from '../../shared/hooks/useConfirm';
import { useListLoader, safePagination } from '../../shared/hooks/useListLoader';
import { getMessages, updateMessage, deleteMessage } from '../../shared/services/vendorService';
import { formatDateTime } from '../../shared/utils/formatters';
import Button from '../../shared/components/Button';
import Input from '../../shared/components/Input';
import ConfirmModal from '../../shared/components/ConfirmModal';

const linkClass = 'text-green-600 hover:text-green-700 break-all';

export default function MessagesPage() {
  const { showToast } = useToast();
  const { confirmState, confirm } = useConfirm();
  const [messages, setMessages] = useState([]);
  const [stats, setStats] = useState({ total: 0, open: 0 });
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ search: '', status: '' });
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, pages: 1 });

  const fetchMessages = async (isCurrent = () => true) => {
    setLoading(true);
    try {
      const response = await getMessages({ page: pagination.page, limit: pagination.limit, ...filters });
      if (!isCurrent()) return;
      setMessages(response.messages || []);
      setStats(response.stats);
      setPagination(safePagination(response.pagination));
    } catch (error) {
      if (!isCurrent()) return;
      showToast(error.message || 'Failed to load messages', 'error');
    } finally {
      if (isCurrent()) setLoading(false);
    }
  };

  useListLoader(fetchMessages, [pagination.page, filters], filters.search ? 300 : 0);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const goToPage = (page) => setPagination((prev) => ({ ...prev, page }));

  const handleToggle = async (item) => {
    try {
      await updateMessage(item.id, !item.is_resolved);
      showToast(item.is_resolved ? 'Message opened again' : 'Message marked as done', 'success');
      fetchMessages();
    } catch (error) {
      showToast(error.message || 'Failed to update message', 'error');
    }
  };

  const handleDelete = async (item) => {
    const confirmed = await confirm({
      title: 'Delete Message',
      message: `Are you sure you want to delete the message from "${item.name}"? This action cannot be undone.`,
      type: 'danger',
    });
    if (!confirmed) return;

    try {
      await deleteMessage(item.id);
      showToast('Message deleted successfully', 'success');
      fetchMessages();
    } catch (error) {
      showToast(error.message || 'Failed to delete message', 'error');
    }
  };

  return (
    <div className="p-6">
      <ConfirmModal {...confirmState} />

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Messages</h1>
        <p className="text-gray-600 mt-1">Messages customers sent from the Contact page</p>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <p className="text-sm text-gray-600">New Messages</p>
          <p className="text-2xl font-bold text-yellow-600 mt-1">{stats.open}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <p className="text-sm text-gray-600">Total Messages</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{stats.total}</p>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Input
            className="md:col-span-2"
            placeholder="Search by name, email, phone or message..."
            value={filters.search}
            onChange={(e) => handleFilterChange('search', e.target.value)}
          />
          <select
            aria-label="Status"
            value={filters.status}
            onChange={(e) => handleFilterChange('status', e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
          >
            <option value="">All Messages</option>
            <option value="open">New</option>
            <option value="done">Done</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="bg-white rounded-lg border border-gray-200 p-8 animate-pulse space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 bg-gray-200 rounded"></div>
          ))}
        </div>
      ) : messages.length === 0 ? (
        <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
          <h3 className="text-lg font-medium text-gray-900 mb-2">No messages found</h3>
          <p className="text-gray-600">
            {filters.search || filters.status
              ? 'Try adjusting your filters'
              : 'Messages will appear here when customers use the contact form'}
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-lg border border-gray-200 divide-y divide-gray-200">
          {messages.map((item) => (
            <article key={item.id} className="p-6">
              <div className="flex items-start justify-between gap-4">
                <h2 className="text-base font-semibold text-gray-900 break-words min-w-0">{item.subject || 'No subject'}</h2>
                <span
                  className={`px-2 py-1 rounded-full text-xs font-medium ${
                    item.is_resolved ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                  }`}
                >
                  {item.is_resolved ? 'Done' : 'New'}
                </span>
              </div>

              <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1 text-sm text-gray-600">
                <span className="font-medium text-gray-900">{item.name}</span>
                <a href={`mailto:${item.email}`} className={linkClass}>{item.email}</a>
                {item.phone && <a href={`tel:${item.phone.replace(/\s/g, '')}`} className={linkClass}>{item.phone}</a>}
                <span>{formatDateTime(item.created_at)}</span>
              </div>

              <p className="mt-3 text-gray-700 whitespace-pre-wrap break-words">{item.message}</p>

              <div className="flex gap-2 mt-4">
                <Button size="sm" variant={item.is_resolved ? 'outline' : 'primary'} onClick={() => handleToggle(item)}>
                  {item.is_resolved ? 'Open Again' : 'Mark as Done'}
                </Button>
                <Button size="sm" variant="outline" className="text-red-600" onClick={() => handleDelete(item)}>
                  Delete
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}

      {pagination.pages > 1 && (
        <div className="mt-6 flex items-center justify-between">
          <p className="text-sm text-gray-600">
            Page {pagination.page} of {pagination.pages} ({pagination.total} messages)
          </p>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => goToPage(pagination.page - 1)} disabled={pagination.page === 1}>
              Previous
            </Button>
            <Button
              variant="outline"
              onClick={() => goToPage(pagination.page + 1)}
              disabled={pagination.page === pagination.pages}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
