import Image from "next/image";
import Link from "next/link";
import { Mail } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

const teamMembers = [
    {
        name: "Ishaan Chitre",
        major: "Computer Science",
        email: "ipc66476@uga.edu",
        github: "https://github.com/ishaanchitre12",
        linkedin: "https://www.linkedin.com/in/ishaanchitre/",
    },
    {
        name: "Jon Caiazzo",
        major: "Computer Science",
        email: "jtc01228@uga.edu",
        github: "https://github.com/Jon-C12",
        linkedin: "https://www.linkedin.com/in/jon-caiazzo/",
    },
    {
        name: "Jordon Adams",
        major: "Computer Science",
        email: "jja44841@uga.edu",
        github: "https://github.com/jordonadams04",
        linkedin: "www.linkedin.com/in/jordon-adams-07b4ab297httwwps",
    },
    {
        name: "Mia Liang",
        major: "Computer Science",
        email: "xl52914@uga.edu",
        github: "https://github.com/mialx1234",
        linkedin: "www.linkedin.com/in/mia-liang-612112244",
    },
];

export default function AboutPage() {
    return (
        <div className="min-h-screen bg-[#f8fafc]">
            <Navbar />

            <main className="mx-auto max-w-7xl px-6 py-12">
                <section className="rounded-[2rem] bg-white px-8 py-12 text-center shadow-sm">
                    <div className="mx-auto mb-6 flex justify-center">
                        <div className="relative h-24 w-24 overflow-hidden rounded-2xl">
                            <Image
                                src="/images/logo.svg"
                                alt="CampusBuddy logo"
                                fill
                                className="object-contain"
                            />
                        </div>
                    </div>

                    <h1 className="text-4xl font-bold text-[#0f172a]">About CampusBuddy</h1>
                    <p className="mx-auto mt-6 max-w-3xl text-base leading-8 text-[#475569]">
                        CampusBuddy is a community-driven platform built for UGA students to
                        discuss courses, explore mini-courses, review professors, share
                        learning resources, and support each other through academic life.
                        Our goal is to make it easier for students to learn from real
                        experiences and connect with helpful course-related content in one
                        place.
                    </p>
                </section>

                <section className="mt-10">
                    <h2 className="mb-6 text-3xl font-bold text-[#0f172a]">
                        Meet the Team
                    </h2>

                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                        {teamMembers.map((member) => (
                            <div
                                key={member.name}
                                className="rounded-[2rem] border border-gray-200 bg-white p-6 shadow-sm"
                            >
                                <h3 className="text-2xl font-bold text-[#0f172a]">
                                    {member.name}
                                </h3>

                                <p className="mt-2 text-sm font-medium text-[#ba1a30]">
                                    {member.major}
                                </p>

                                <div className="mt-4 flex items-center gap-2 text-sm text-[#475569]">
                                    <Mail className="h-4 w-4" />
                                    <span>{member.email}</span>
                                </div>

                                <div className="mt-5 flex items-center gap-3">
                                    <Link
                                        href={member.github}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="rounded-full border border-gray-200 px-4 py-2 text-sm font-semibold text-[#475569] transition hover:border-[#ba1a30] hover:text-[#ba1a30]"
                                    >
                                        GitHub
                                    </Link>

                                    <Link
                                        href={member.linkedin}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="rounded-full border border-gray-200 px-4 py-2 text-sm font-semibold text-[#475569] transition hover:border-[#ba1a30] hover:text-[#ba1a30]"
                                    >
                                        LinkedIn
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
}