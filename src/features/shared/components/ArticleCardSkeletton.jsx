import { Card } from '../../../shared/shadcn/card/card';
import { Skeleton } from '../../../shared/shadcn/skeleton/skeleton';

// Stands in for an article card while the articles load
const ArticleCardSkeletton = () => {
    return (
        <Card className='gap-0 overflow-hidden py-0'>
            <Skeleton className='h-48 rounded-none' />
            <div className='flex flex-col gap-3 p-4'>
                <Skeleton className='h-5 w-3/4' />
                <Skeleton className='h-4 w-full' />
                <Skeleton className='h-4 w-1/2' />
            </div>
        </Card>
    );
};
export default ArticleCardSkeletton;
