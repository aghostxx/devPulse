'use client'

import React from 'react'
import ThemeToggle from './ThemeToggle'
import { useUser } from '@auth0/nextjs-auth0/client'
import { useGithubUser } from "@/hooks/useGithubUser"
import { Button } from '@/components/ui/button'
import LoginButton from './LoginButton'
import LogoutButton from './LogoutButton'


const Navbar = () => {
    const { user, isLoading, error } = useUser()

    // const userQuery = useGithubUser()

  return (
    <div className='w-full h-16 bg-chart-2 flex items-center justify-between px-6'>
        <div className="left text-foreground">Interactive Git</div>
        <div className="right flex items-center justify-center gap-4">
            <ThemeToggle/>
            {isLoading ? (
                <Button variant='outline'>Loading...</Button>
            ) : user ? (
                <LogoutButton/>
            ) : (
                <LoginButton/>
            )}
        </div>
    </div>
  )
}

export default Navbar
