import httpStatus from "http-status";
import { prisma } from "../../lib/prisma";
import { AppError } from "../../utils/AppError";

const createCategory = async (payload: { name: string; description?: string }) => {
    const result = await prisma.category.create({ data: payload });
    return result;
};

const getAllCategories = async () => {
    const result = await prisma.category.findMany({ orderBy: { name: "asc" } });
    return result;
};

const updateCategory = async (id: string, payload: { name?: string; description?: string }) => {
    await prisma.category.findUniqueOrThrow({ where: { id } }).catch(() => {
        throw new AppError(httpStatus.NOT_FOUND, "Category not found");
    });

    const result = await prisma.category.update({ where: { id }, data: payload });
    return result;
};

const deleteCategory = async (id: string) => {
    await prisma.category.findUniqueOrThrow({ where: { id } }).catch(() => {
        throw new AppError(httpStatus.NOT_FOUND, "Category not found");
    });

    await prisma.category.delete({ where: { id } });
};

export const categoryService = {
    createCategory,
    getAllCategories,
    updateCategory,
    deleteCategory,
};
