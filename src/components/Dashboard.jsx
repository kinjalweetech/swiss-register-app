import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  flexRender,
} from '@tanstack/react-table';
import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import { FiLogOut, FiDownload, FiPlus, FiTrash2, FiEdit2 } from 'react-icons/fi';

// Sample data - in a real app, this would come from an API
const sampleData = [
  { id: 1, name: 'Rahul Sharma', position: 'Tailor', date: '2025-11-24', inTime: '09:00', outTime: '18:00', status: 'Present' },
  { id: 2, name: 'Priya Patel', position: 'Cutter', date: '2025-11-24', inTime: '09:15', outTime: '18:15', status: 'Present' },
  { id: 3, name: 'Amit Desai', position: 'Iron Master', date: '2025-11-24', inTime: '09:05', outTime: '18:10', status: 'Present' },
];

export default function Dashboard() {
  const [data, setData] = useState(sampleData);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Check if user is authenticated
    const isAuthenticated = localStorage.getItem('isAuthenticated');
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('isAuthenticated');
    navigate('/login');
  };

  const handleExportExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Attendance');
    XLSX.writeFile(workbook, 'attendance.xlsx');
  };

  const handleExportPDF = () => {
    const doc = new jsPDF();
    
    // Add title
    doc.setFontSize(20);
    doc.text('Attendance Report', 14, 22);
    doc.setFontSize(12);
    doc.setTextColor(100);
    
    // Add table
    doc.autoTable({
      head: [['ID', 'Name', 'Position', 'Date', 'In Time', 'Out Time', 'Status']],
      body: data.map(item => [
        item.id,
        item.name,
        item.position,
        item.date,
        item.inTime,
        item.outTime,
        item.status
      ]),
      startY: 30,
      styles: { fontSize: 10 },
      headStyles: { fillColor: [41, 128, 185] }
    });
    
    doc.save('attendance.pdf');
  };

  const columns = useMemo(
    () => [
      {
        header: 'ID',
        accessorKey: 'id',
      },
      {
        header: 'Name',
        accessorKey: 'name',
      },
      {
        header: 'Position',
        accessorKey: 'position',
      },
      {
        header: 'Date',
        accessorKey: 'date',
      },
      {
        header: 'In Time',
        accessorKey: 'inTime',
      },
      {
        header: 'Out Time',
        accessorKey: 'outTime',
      },
      {
        header: 'Status',
        accessorKey: 'status',
      },
      {
        header: 'Actions',
        cell: ({ row }) => (
          <div className="flex space-x-2">
            <button
              onClick={() => handleEdit(row.original.id)}
              className="text-blue-600 hover:text-blue-800"
            >
              <FiEdit2 />
            </button>
            <button
              onClick={() => handleDelete(row.original.id)}
              className="text-red-600 hover:text-red-800"
            >
              <FiTrash2 />
            </button>
          </div>
        ),
      },
    ],
    []
  );

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  const handleAddNew = () => {
    // In a real app, this would open a modal or navigate to a form
    alert('Add new attendance entry');
  };

  const handleEdit = (id) => {
    // In a real app, this would open a modal or navigate to an edit form
    alert(`Edit entry with ID: ${id}`);
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this entry?')) {
      setData(data.filter(item => item.id !== id));
    }
  };

 return (
  <div className="min-h-screen bg-gray-100">
    
    {/* Top Navbar */}
    <header className="bg-white shadow-sm px-6 py-4 flex justify-between items-center">
      <h2 className="text-2xl font-semibold text-indigo-600">
        SwissFort Register
      </h2>

      <button
        onClick={handleLogout}
        className="flex items-center gap-2 bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600"
      >
        <FiLogOut /> Logout
      </button>
    </header>


    {/* Main Body */}
    <div className="p-6">

      {/* Top Action Buttons */}
      <div className="flex flex-wrap gap-3 mb-5">
        
        <button
          onClick={handleAddNew}
          className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700"
        >
          <FiPlus /> Add New
        </button>

        <button
          onClick={handleExportExcel}
          className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
        >
          <FiDownload /> Export Excel
        </button>

        <button
          onClick={handleExportPDF}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
        >
          <FiDownload /> Export PDF
        </button>

      </div>


      {/* Table Card */}
      <div className="bg-white shadow-md rounded-lg p-4 overflow-x-auto">
        
        <table className="min-w-full table-auto">
          <thead>
            {table.getHeaderGroups().map(headerGroup => (
              <tr key={headerGroup.id} className="bg-gray-200 text-gray-700">
                {headerGroup.headers.map(header => (
                  <th
                    key={header.id}
                    className="px-4 py-3 text-left font-semibold border"
                  >
                    {flexRender(
                      header.column.columnDef.header,
                      header.getContext()
                    )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>

          <tbody>
            {table.getRowModel().rows.map(row => (
              <tr key={row.id} className="hover:bg-gray-100 border-b">
                {row.getVisibleCells().map(cell => (
                  <td key={cell.id} className="px-4 py-3 border">
                    {flexRender(
                      cell.column.columnDef.cell,
                      cell.getContext()
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>

      </div>


      {/* Pagination */}
      <div className="flex justify-between mt-5 items-center">
        
        <button
          className="px-3 py-2 bg-gray-300 rounded hover:bg-gray-400"
          onClick={() => table.previousPage()}
          disabled={!table.getCanPreviousPage()}
        >
          Previous
        </button>

        <span className="text-gray-700 font-medium">
          Page {table.getState().pagination.pageIndex + 1} of{' '}
          {table.getPageCount()}
        </span>

        <button
          className="px-3 py-2 bg-gray-300 rounded hover:bg-gray-400"
          onClick={() => table.nextPage()}
          disabled={!table.getCanNextPage()}
        >
          Next
        </button>

      </div>

    </div>

  </div>
);

}
