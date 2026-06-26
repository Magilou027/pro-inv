import React from 'react';
import { ArrowUpDown } from 'lucide-react';

const SortableHeader = ({ children, name, sortConfig, requestSort }) => (
    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer" onClick={() => requestSort(name)}>
        <div className="flex items-center">
            {children}
            {sortConfig.key === name && <ArrowUpDown className="w-4 h-4 ml-2" />}
        </div>
    </th>
);

export default SortableHeader;