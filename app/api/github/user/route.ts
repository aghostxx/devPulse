import { getGithubUser } from "@/lib/github"
import { NextResponse } from "next/server"

export async function GET(){
    const response = await getGithubUser();
    
    if(!response){
        return NextResponse.json(
            { message: 'GitHub user not found' },
            { status: 404 }
        )
    }

    return NextResponse.json(response)
}