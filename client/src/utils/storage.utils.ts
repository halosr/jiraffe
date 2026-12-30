export default function setCookie(name: string, value: string, exp: number=1000): boolean {
    const currentTime: number = Date.now();
    const expireTime = new Date(currentTime + exp);

    try {
        const cookieInfo = `${name}=${value};expires=${expireTime};path=/;Secure;SameSite=Lax`;
        document.cookie = cookieInfo;
        return true;
    } catch {
        return false;
    }
}
