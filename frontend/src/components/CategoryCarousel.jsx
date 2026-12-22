import React from 'react';
import { Button } from './ui/button';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { setSearchedQuery } from '@/redux/jobSlice';
import { BarChart3, Code2, Layers3, PenTool, Server } from 'lucide-react';

const category = [
    { title: "Frontend Developer", icon: Code2 },
    { title: "Backend Developer", icon: Server },
    { title: "Data Science", icon: BarChart3 },
    { title: "Graphic Designer", icon: PenTool },
    { title: "FullStack Developer", icon: Layers3 }
]

const CategoryCarousel = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const searchJobHandler = (query) => {
        dispatch(setSearchedQuery(query));
        navigate("/browse");
    }

    return (
        <section className="mx-auto max-w-7xl px-4 pb-8 sm:px-6 sm:pb-12">
            <div className="mb-4 text-center sm:mb-5">
                <p className="text-sm font-semibold text-muted-foreground">Explore roles by interest</p>
            </div>
            <div className="flex flex-wrap justify-center gap-3">
                {category.map(({ title, icon: Icon }) => (
                    <Button key={title} onClick={() => searchJobHandler(title)} variant="outline" className="h-11 gap-2 rounded-full bg-card px-4 hover:border-primary/40 hover:text-primary">
                        <Icon className="size-4 text-primary" />{title}
                    </Button>
                ))}
            </div>
        </section>
    )
}

export default CategoryCarousel
