import { Fragment, useState, useEffect } from 'react';
import { Menu, Transition } from '@headlessui/react';
import { Bell } from 'lucide-react';
import api from '../utils/api';
import toast from 'react-hot-toast';

const NotificationCenter = () => {
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);

    const fetchNotifications = async () => {
        try {
            const { data } = await api.get('/notifications');
            setNotifications(data.notifications);
            setUnreadCount(data.unreadCount);
        } catch (error) {
            console.error("Failed to load notifications", error);
        }
    };

    const markAllRead = async () => {
        try {
            await api.put('/notifications/read');
            setUnreadCount(0);
            setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
            toast.success('All marked as read');
        } catch (error) {
            console.error(error);
        }
    };

    useEffect(() => {
        fetchNotifications();
        const interval = setInterval(fetchNotifications, 60000); // Poll every minute
        return () => clearInterval(interval);
    }, []);

    return (
        <Menu as="div" className="relative z-50">
            <Menu.Button className="relative p-2 text-gray-400 hover:text-white transition-colors bg-white/5 hover:bg-white/10 rounded-full">
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                    <span className="absolute top-0 right-0 inline-flex items-center justify-center px-1.5 py-0.5 text-xs font-bold leading-none text-white transform translate-x-1/4 -translate-y-1/4 bg-red-500 rounded-full">
                        {unreadCount}
                    </span>
                )}
            </Menu.Button>
            <Transition
                as={Fragment}
                enter="transition ease-out duration-100"
                enterFrom="transform opacity-0 scale-95"
                enterTo="transform opacity-100 scale-100"
                leave="transition ease-in duration-75"
                leaveFrom="transform opacity-100 scale-100"
                leaveTo="transform opacity-0 scale-95"
            >
                <Menu.Items className="absolute right-0 mt-2 w-80 origin-top-right divide-y divide-gray-700 rounded-md bg-gray-900 shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none border border-white/10">
                    <div className="p-3 border-b border-white/10 flex justify-between items-center">
                        <h3 className="text-sm font-medium text-white">Notifications</h3>
                        {unreadCount > 0 && (
                            <button onClick={markAllRead} className="text-xs text-purple-400 hover:text-purple-300">
                                Mark all read
                            </button>
                        )}
                    </div>
                    <div className="max-h-96 overflow-y-auto">
                        {notifications.length === 0 ? (
                            <div className="p-4 text-center text-gray-500 text-sm">No notifications</div>
                        ) : (
                            notifications.map((note) => (
                                <Menu.Item key={note._id}>
                                    {({ active }) => (
                                        <div className={`p-3 ${active ? 'bg-white/5' : ''} ${!note.isRead ? 'bg-white/5 border-l-2 border-purple-500' : ''}`}>
                                            <p className="text-sm text-white">{note.message}</p>
                                            <p className="text-xs text-gray-500 mt-1">{new Date(note.createdAt).toLocaleTimeString()}</p>
                                        </div>
                                    )}
                                </Menu.Item>
                            ))
                        )}
                    </div>
                </Menu.Items>
            </Transition>
        </Menu>
    );
};

export default NotificationCenter;
