import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '../../../shared/shadcn/button/button';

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
    const { t } = useTranslation();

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

    return (
        <nav aria-label={t('common.pagination')} className='flex items-center justify-center gap-4'>
            <Button variant='outline' size='sm' onClick={handlePrevious} disabled={currentPage === 1}>
                <ChevronLeft className='rtl:rotate-180' />
                Previous
            </Button>
            <span className='text-sm text-muted-foreground'>
                Page {currentPage} of {totalPages}
            </span>
            <Button variant='outline' size='sm' onClick={handleNext} disabled={currentPage === totalPages}>
                Next
                <ChevronRight className='rtl:rotate-180' />
            </Button>
        </nav>
    );
};

export default Pagination;
