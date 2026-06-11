import NextAuth from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import { prisma } from "@/lib/db"
import { USER_STATUS } from "@/constants/enums"
import { APP_ROUTES } from "@/constants/routes"
import { UI_LABELS } from "@/constants/messages"

const handler = NextAuth({
    providers: [
        CredentialsProvider({
            name: 'Credentials',
            credentials: {
                username: { label: UI_LABELS.USERNAME, type: "text" },
                password: { label: UI_LABELS.PASSWORD, type: "password" }
            },
            async authorize(credentials) {
                if (!credentials?.username || !credentials?.password) return null

                try {
                    const user = await prisma.user.findUnique({
                        where: { username: credentials.username }
                    })

                    if (user && user.password === credentials.password) {
                        return {
                            id: user.id,
                            name: user.username,
                            role: user.role,
                            status: user.status
                        }
                    }
                } catch (e) {
                    console.error(e)
                }
                return null
            }
        })
    ],
    callbacks: {
        async session({ session, token }) {
            if (session?.user && token) {
                session.user.id = token.id
                session.user.role = token.role
                session.user.status = token.status
            }
            if (session?.user?.status === USER_STATUS.PENDING || session?.user?.status === USER_STATUS.REJECTED) {
                // Force signout or handle in middleware? 
                // For now, we will handle in UI or simply error out at login if strict.
                // Ideally if status isn't APPROVED, login should fail or redirect to pending page.
            }
            return session
        },
        async jwt({ token, user }) {
            if (user) {
                token.id = user.id
                token.role = user.role
                token.status = user.status
            }
            return token
        },
        async signIn({ user }) {
            if (user.status !== USER_STATUS.APPROVED) {
                // Return string to redirect or false to display error
                // returning false displays generic error.
                // can throw Error here to customize?
                return false
            }
            return true
        }
    },
    pages: {
        signIn: APP_ROUTES.LOGIN,
    },
    secret: process.env.NEXTAUTH_SECRET,
})

export { handler as GET, handler as POST }
