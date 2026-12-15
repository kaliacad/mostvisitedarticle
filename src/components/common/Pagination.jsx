import { useEffect } from 'react';

/*
This component needs some props as this one:
<Pagination items={data} itemsPerPage={10} onPageChange={handlePageChange} />
Where: 
- articles is the list of data to be displayed fetched
- itemsPerPage an number of data per page to be determined
- handlePageChange is a function to update the array of currentItems (items of the current page)  :    

Testez la fonctionnalité avec la route "/exemple_pagination"
*/

// Set resetOnItemsChange to false for a list that grows while it loads, so the reader stays on their page
const Pagination = ({ items, itemsPerPage, onPageChange, onCurrentChange, currentPage, totalPages, resetOnItemsChange = true }) => {
    useEffect(() => {
        if (resetOnItemsChange) onCurrentChange(1);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [items, itemsPerPage]);

    useEffect(() => {
        const paginatedItems = items.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
        onPageChange(currentPage, paginatedItems);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [currentPage, items, itemsPerPage]);

    const handlePrevious = () => {
        if (currentPage > 1) {
            onCurrentChange(currentPage - 1);
        }
    };

    const handleNext = () => {
        if (currentPage < totalPages) {
            onCurrentChange(currentPage + 1);
        }
    };

    const buttonClasses =
        'bg-gray-300 text-gray-900 font-medium px-4 py-1.5 rounded-sm ' +
        'hover:bg-gray-400 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-gray-600 focus-visible:ring-offset-2 ' +
        'disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-gray-300';

    return (
        <div className='pagination flex items-center justify-center gap-4 my-4'>
            <button onClick={handlePrevious} disabled={currentPage === 1} className={buttonClasses}>
                Previous
            </button>
            <span className='mx-4 font-bold text-xl text-white'>
                Page {currentPage} of {totalPages}
            </span>
            <button onClick={handleNext} disabled={currentPage === totalPages} className={buttonClasses}>
                Next
            </button>
        </div>
    );
};

export default Pagination;
