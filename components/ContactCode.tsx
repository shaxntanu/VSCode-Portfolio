import styles from '@/styles/ContactCode.module.css';
import { useLanguage } from '@/contexts/LanguageContext';

const contactCategories = [
  {
    category: 'Professional',
    items: [
      {
        social: 'E-Mail (Personal)',
        link: 'shaxntanu@gmail.com',
        href: 'mailto:shaxntanu@gmail.com',
      },
      {
        social: 'E-Mail (College)',
        link: 'sshantanu_be25@thapar.edu',
        href: 'mailto:sshantanu_be25@thapar.edu',
      },
      {
        social: 'Mobile',
        link: '+91 94181 09763',
        href: 'tel:+919418109763',
      },
      {
        social: 'X (Twitter)',
        link: 'shaxntanu',
        href: 'https://x.com/shaxntanu',
      },
      {
        social: 'LinkedIn',
        link: 'Shantanu M.',
        href: 'https://www.linkedin.com/in/shantanu-maratha28',
      },
      {
        social: 'ORCID',
        link: '0009-0008-4403-0670',
        href: 'https://orcid.org/0009-0008-4403-0670',
      },
    ],
  },
  {
    category: 'Engineering',
    items: [
      {
        social: 'GitHub',
        link: 'shaxntanu',
        href: 'https://github.com/shaxntanu',
      },
      {
        social: 'HDLBits',
        link: 'shaxntanu',
        href: 'https://hdlbits.01xz.net/wiki/Special:VlgStats/DDA5C05FACCB04C3',
      },
      {
        social: 'CircuitVerse',
        link: 'shaxntanu',
        href: 'https://circuitverse.org/users/444204',
      },
      {
        social: 'CircuitLab',
        link: 'shaxntanu',
        href: 'https://www.circuitlab.com/user/shaxntanu/',
      },
      {
        social: 'Tinkercad',
        link: 'shaxntanu',
        href: 'https://www.tinkercad.com/users/hhBNMRS8o1o?type=circuits',
      },
      {
        social: 'Hackaday',
        link: 'shaxntanu',
        href: 'https://hackaday.io/shaxntanu',
      },
      {
        social: 'Instructables',
        link: 'shaxntanu',
        href: 'https://www.instructables.com/member/shaxntanu',
      },
      {
        social: 'Google for Developers',
        link: 'shaxntanu',
        href: 'https://g.dev/shaxntanu',
      },
    ],
  },
  {
    category: 'Developer Platforms',
    items: [
      {
        social: 'Kaggle',
        link: 'shaxntanu',
        href: 'https://www.kaggle.com/shaxntanu',
      },
      {
        social: 'Hugging Face',
        link: 'shaxntanu',
        href: 'https://huggingface.co/shaxntanu',
      },
      {
        social: 'Git City',
        link: 'shaxntanu',
        href: 'https://www.thegitcity.com/dev/shaxntanu',
      },
      {
        social: 'LeetCode',
        link: 'shaxntanu',
        href: 'https://leetcode.com/u/shaxntanu/',
      },
      {
        social: 'Medium',
        link: 'shaxntanu',
        href: 'https://shaxntanu.medium.com',
      },
      {
        social: 'Hashnode',
        link: 'shaxntanu',
        href: 'https://hashnode.com/@shaxntanu',
      },
      {
        social: 'GSSoC',
        link: 'shaxntanu',
        href: 'https://gssoc.girlscript.org/profile/57b69c1c-a1c8-454a-a4c5-1e94093eefd7',
      },
    ],
  },
  {
    category: 'Personal',
    items: [
      {
        social: 'Matiks',
        link: 'shaxntanu',
        href: 'https://app.matiks.org/profile/shaxntanu',
      },
      {
        social: 'Duolingo',
        link: 'shaxntanu',
        href: 'https://www.duolingo.com/profile/shaxntanu',
      },
      {
        social: 'Monkeytype',
        link: 'shaxntanu',
        href: 'https://monkeytype.com/profile/shaxntanu',
      },
      {
        social: 'VSCO',
        link: 'shaxntanu',
        href: 'https://vsco.co/shaxntanu',
      },
    ],
  },
];

const ContactCode = () => {
  const { t } = useLanguage();
  const categoryKeys: Record<string, string> = {
    Professional: 'contact.professional',
    Engineering: 'contact.engineering',
    'Developer Platforms': 'contact.platforms',
    Personal: 'contact.personal',
  };

  return (
    <div className={styles.code}>
      <p className={styles.line}>
        <span className={styles.className}>.socials</span> &#123;
      </p>
      {contactCategories.map((category, catIndex) => (
        <div key={catIndex}>
          <p className={`${styles.line} ${styles.category}`}>
            <span className={styles.categoryName}>{t(categoryKeys[category.category], {}, category.category)}</span> &#123;
          </p>
          {category.items.map((item, itemIndex) => (
            <p className={`${styles.line} ${styles.property}`} key={itemIndex}>
              <span className={styles.indent}>{item.social}:</span>{' '}
              <a href={item.href} target="_blank" rel="noopener noreferrer">
                {item.link}
              </a>
              ;
            </p>
          ))}
          <p className={`${styles.line} ${styles.category}`}>&#125;</p>
        </div>
      ))}
      <p className={styles.line}>&#125;</p>
    </div>
  );
};

export default ContactCode;
