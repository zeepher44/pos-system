interface  Config {
    db_url: string;
    public_url: string;
    jwt_secret : string
    local_port?: number
    arcjet_key? : string
}

export const configs: Config = {
    db_url: process.env.DATABASE_URL || "",
    public_url: process.env.PUBLIC_URL || "",
    jwt_secret : process.env.JWT_SECRET || "",
    arcjet_key : process.env.ARCJET_KEY || "",
}