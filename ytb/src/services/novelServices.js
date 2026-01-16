import {get, post,postDirectly, patch, del} from '../utils/request';

export const getNovel = async () => {
    const result = await get('api/novel/getNovel' , { withCredentials: true });
    return result;
}
export const postNovel = async (option) => {
    const result = await postDirectly(option, `api/novel/create`, { withCredentials: true });
    return result;
}

export const updateNovel = async (option, novelId) => {
    const result = await postDirectly(option, `api/novel/edit/${novelId}`)
    return result;
}
export const deleteNovel = async (novelId) => {
    const result = await del(`api/novel/delete/${novelId}`);
    return result;
}