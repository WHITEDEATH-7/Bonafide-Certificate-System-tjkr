import React, { useState } from 'react';
import Icon from '../components/Icon';
import DashboardLayout from '../components/DashboardLayout';
import Header from '../components/Header';

const SystemSupport = () => {
    const [openFaq, setOpenFaq] = useState(null);

    const toggleFaq = (index) => {
        setOpenFaq(openFaq === index ? null : index);
    };

    const faqs = [
        {
            q: 'How long does the bonafide certificate approval take?',
            a: 'Usually, HOD recommendations are completed within 1-2 working days. Once recommended, the Registrar approves it within 24 hours. The entire process typically takes 2-3 working days.'
        },
        {
            q: 'What supporting documents need to be uploaded?',
            a: 'You must upload a valid fee receipt or admission letter of the current academic year as proof of enrollment.'
        },
        {
            q: 'My name or enrollment ID is incorrect. How do I fix it?',
            a: 'Academic details (Name, Enrollment ID, and Department) are read-only and locked to match GEC college records. Please contact the Student Section of the Registrar Office directly to request updates.'
        },
        {
            q: 'Is the downloaded PDF certificate officially valid?',
            a: 'Yes, the certificate contains an automated QR validation code and digital registrar stamp, making it officially valid for scholarships, passport applications, and other student schemes.'
        }
    ];

    return (
        <DashboardLayout>
            <Header title="Support & FAQ" subtitle="Get support from the Student Section or read common FAQs" />
            <div className="flex-1 overflow-y-auto p-6 md:p-8 bg-gray-50">
                <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left side: Contact Card */}
                    <div className="lg:col-span-1 space-y-6">
                        <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm space-y-5">
                            <h3 className="text-md font-bold text-gray-800 flex items-center border-b border-gray-50 pb-3">
                                <Icon name="contact_emergency" className="text-primary mr-2" size={20} />
                                Registrar Office
                            </h3>

                            <div className="space-y-4 text-xs text-gray-600">
                                <div>
                                    <span className="block font-bold text-gray-400 uppercase tracking-wider mb-1">Office Location</span>
                                    <p className="text-gray-700 leading-relaxed font-semibold">
                                        Student Section, Admin Block,<br />
                                        Government Engineering College (GEC), Modasa
                                    </p>
                                </div>

                                <div>
                                    <span className="block font-bold text-gray-400 uppercase tracking-wider mb-1">Support Email</span>
                                    <a href="mailto:sts@gecmodasa.ac.in" className="text-primary hover:underline font-medium block">sts@gecmodasa.ac.in</a>
                                    <a href="mailto:gec-modasa-dte@gujarat.gov.in" className="text-gray-400 hover:underline block mt-0.5">gec-modasa-dte@gujarat.gov.in</a>
                                </div>

                                <div>
                                    <span className="block font-bold text-gray-400 uppercase tracking-wider mb-1">Phone Helpline</span>
                                    <p className="text-gray-700 font-mono font-medium">(+91) 02774 242633 / 242634</p>
                                </div>

                                <div>
                                    <span className="block font-bold text-gray-400 uppercase tracking-wider mb-1">Working Hours</span>
                                    <div className="space-y-1 text-gray-500 font-medium">
                                        <div className="flex justify-between">
                                            <span>Mon – Fri:</span>
                                            <span>10:30 AM – 6:10 PM</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span>Saturday:</span>
                                            <span className="text-right">10:30 AM – 6:10 PM<br/>(Closed 2nd & 4th Sat)</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span>Sunday:</span>
                                            <span>Closed</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right side: FAQs and Message Form */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* FAQs */}
                        <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm">
                            <h3 className="text-md font-bold text-gray-800 border-b border-gray-100 pb-3 mb-4 flex items-center">
                                <Icon name="help" className="text-primary mr-2" size={20} />
                                Frequently Asked Questions
                            </h3>

                            <div className="space-y-3">
                                {faqs.map((faq, index) => (
                                    <div key={index} className="border border-gray-100 rounded-xl overflow-hidden">
                                        <button
                                            onClick={() => toggleFaq(index)}
                                            className="w-full flex justify-between items-center p-4 bg-gray-50/50 hover:bg-gray-50 text-left transition-colors"
                                        >
                                            <span className="text-sm font-semibold text-gray-700">{faq.q}</span>
                                            <Icon name="chevron_right" className={`text-gray-400 transition-transform duration-200 ${openFaq === index ? 'rotate-180 text-primary' : ''}`} size={20} />
                                        </button>
                                        {openFaq === index && (
                                            <div className="p-4 border-t border-gray-100 text-xs text-gray-500 leading-relaxed bg-white">
                                                {faq.a}
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>


                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
};

export default SystemSupport;
